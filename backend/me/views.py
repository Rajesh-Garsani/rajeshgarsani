import os
import re
import html
import hashlib

from django.core.cache import cache
from django.core.mail import EmailMessage
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import (
    Profile,
    Project,
    SkillCategory,
    SocialLink,
    ContactMessage,
    ServicePackage,
    FAQ,
    ServiceContact,
    Experience,
)
from .serializers import (
    ProfileSerializer,
    ProjectSerializer,
    SkillCategorySerializer,
    SocialLinkSerializer,
    ServicePackageSerializer,
    FAQSerializer,
    ServiceContactSerializer,
    ExperienceSerializer,
)


# ==========================================
# Helper: Strip CKEditor HTML -> clean text
# ==========================================
def _clean_html(value):
    if not value:
        return ""

    text = str(value)
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.IGNORECASE)
    text = re.sub(r"</p>\s*<p[^>]*>", "\n\n", text, flags=re.IGNORECASE)
    text = re.sub(r"</div>\s*<div[^>]*>", "\n", text, flags=re.IGNORECASE)
    text = re.sub(r"<li[^>]*>", "- ", text, flags=re.IGNORECASE)
    text = re.sub(r"</li>", "\n", text, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", "", text)
    text = html.unescape(text)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


# ==========================================
# Helper: Send admin notification email safely
# ==========================================
def _send_admin_email(subject, body, reply_to=None):
    """
    Returns True if email was sent, False otherwise.
    Never raises — contact form should succeed if DB save worked.
    """
    admin_email = (
        getattr(settings, "ADMIN_EMAIL", None)
        or getattr(settings, "EMAIL_HOST_USER", None)
    )
    from_email = (
        getattr(settings, "DEFAULT_FROM_EMAIL", None)
        or getattr(settings, "EMAIL_HOST_USER", None)
    )

    if not admin_email or not from_email:
        print("Email config missing: ADMIN_EMAIL or DEFAULT_FROM_EMAIL not set.")
        return False

    try:
        msg = EmailMessage(
            subject=subject,
            body=body,
            from_email=from_email,
            to=[admin_email],
            reply_to=[reply_to] if reply_to else None,
        )
        msg.send(fail_silently=False)
        return True
    except Exception as email_err:
        print(f"Email sending failed: {email_err}")
        return False


# ==========================================
# Portfolio Data (single GET request)
# ==========================================
@api_view(["GET"])
def portfolio_data(request):
    profile = Profile.objects.first()
    projects = Project.objects.prefetch_related("gallery_images").all()
    skill_categories = SkillCategory.objects.prefetch_related("skills").all()
    socials = SocialLink.objects.all()
    packages = ServicePackage.objects.all()
    faqs = FAQ.objects.all()
    experiences = Experience.objects.all()

    return Response(
        {
            "profile": ProfileSerializer(
                profile, context={"request": request}
            ).data
            if profile
            else None,
            "projects": ProjectSerializer(
                projects, many=True, context={"request": request}
            ).data,
            "skill_categories": SkillCategorySerializer(
                skill_categories, many=True
            ).data,
            "social_links": SocialLinkSerializer(socials, many=True).data,
            "packages": ServicePackageSerializer(packages, many=True).data,
            "faqs": FAQSerializer(faqs, many=True).data,
            "experiences": ExperienceSerializer(experiences, many=True).data,
        }
    )


# ==========================================
# Contact Form
# ==========================================
@api_view(["POST"])
@permission_classes([AllowAny])
def submit_contact(request):
    data = request.data or {}

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    subject = (data.get("subject") or "").strip()
    message = (data.get("message") or "").strip()

    if not name or not email or not subject or not message:
        return Response(
            {"error": "All fields (name, email, subject, message) are required."},
            status=400,
        )

    # 1. Save to DB first
    try:
        ContactMessage.objects.create(
            name=name,
            email=email,
            subject=subject,
            message=message,
        )
    except Exception as db_err:
        print(f"DB error processing contact form: {db_err}")
        return Response(
            {"error": "Could not save your message. Please try again."},
            status=500,
        )

    # 2. Send email independently
    email_subject = f"Portfolio Contact: {subject}"
    email_body = (
        f"You have a new message from your portfolio website!\n\n"
        f"Name: {name}\n"
        f"Email: {email}\n\n"
        f"Message:\n{message}"
    )
    email_sent = _send_admin_email(email_subject, email_body, reply_to=email)

    return Response(
        {
            "success": "Message sent successfully!"
            if email_sent
            else "Message saved successfully! We'll get back to you soon.",
            "email_sent": email_sent,
        },
        status=200,
    )


# ==========================================
# Service-Specific Contact Form
# ==========================================
@api_view(["POST"])
@permission_classes([AllowAny])
def submit_service_contact(request):
    serializer = ServiceContactSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=400)

    # 1. Save inquiry first
    try:
        inquiry = serializer.save()
    except Exception as db_err:
        print(f"DB error processing service contact: {db_err}")
        return Response(
            {"error": "Could not save your inquiry. Please try again."},
            status=500,
        )

    # 2. Send email independently
    email_subject = f"New Service Inquiry: {inquiry.subject}"
    email_body = (
        f"Name: {inquiry.name}\n"
        f"Email: {inquiry.email}\n"
        f"Location: {inquiry.location}\n\n"
        f"Message:\n{inquiry.message}\n\n"
        f"Reference Link: {inquiry.reference_link}\n\n"
        f"(Check Django Admin to see attached reference images if any)"
    )
    email_sent = _send_admin_email(
        email_subject, email_body, reply_to=inquiry.email
    )

    return Response(
        {
            "success": "Service inquiry sent successfully!"
            if email_sent
            else "Inquiry saved successfully! We'll get back to you soon.",
            "email_sent": email_sent,
            "id": inquiry.id,
        },
        status=201,
    )


# ==========================================
# PORTFOLIO CHATBOT (Only answers about Rajesh)
# ==========================================
def _build_portfolio_context():
    profile = Profile.objects.first()
    projects = Project.objects.all()
    categories = SkillCategory.objects.prefetch_related("skills").all()
    packages = ServicePackage.objects.all()
    faqs = FAQ.objects.all()
    socials = SocialLink.objects.all()

    lines = []

    if profile:
        lines.append("=== PROFILE ===")
        lines.append(f"Name: {profile.name}")
        lines.append(f"Title: {profile.title}")
        lines.append(f"Location: {profile.location}")
        lines.append(f"Email: {profile.email}")
        lines.append(f"Phone: {profile.phone}")
        lines.append(f"Education: {profile.education}")
        lines.append(f"About: {_clean_html(profile.about_description_1)}")
        lines.append(f"Hero Bio: {_clean_html(profile.hero_description)}")

    if socials:
        lines.append("\n=== SOCIAL LINKS ===")
        for s in socials:
            lines.append(f"- {s.platform}: {s.url}")

    if categories:
        lines.append("\n=== SKILLS ===")
        for cat in categories:
            skill_names = ", ".join(s.name for s in cat.skills.all())
            lines.append(f"- {cat.name}: {skill_names}")

    if projects:
        lines.append("\n=== PROJECTS ===")
        for p in projects:
            lines.append(
                f"- {p.title} | Tags: {p.tags} | Demo: {p.demo_link or 'N/A'} | "
                f"Source: {p.source_link or 'N/A'} | Description: {_clean_html(p.description)}"
            )

    if packages:
        lines.append("\n=== SERVICE PACKAGES ===")
        for pkg in packages:
            lines.append(
                f"- [{pkg.category}] {pkg.name} - {pkg.title} | Price: {pkg.price} | "
                f"Delivery: {pkg.delivery_time} | Revisions: {pkg.revisions} | "
                f"Best Seller: {'Yes' if pkg.is_best_seller else 'No'} | "
                f"Features: {pkg.features} | Description: {_clean_html(pkg.description)}"
            )

    if faqs:
        lines.append("\n=== FAQs ===")
        for f in faqs:
            lines.append(f"Q: {f.question}\nA: {_clean_html(f.answer)}")

    return "\n".join(lines)


def _offline_fallback_answer(message):
    msg = message.lower().strip()

    if any(
        k in msg
        for k in [
            "who",
            "about",
            "profile",
            "bio",
            "background",
            "summary",
            "intro",
            "rajesh",
            "yourself",
        ]
    ):
        profile = Profile.objects.first()
        if profile:
            clean = _clean_html(profile.about_description_1)
            short = clean[:650].strip()
            if len(clean) > 650:
                short += "..."
            return (
                f"**{profile.name}** is a **{profile.title}** based in **{profile.location}**.\n\n"
                f"{short}"
            )

    if any(
        k in msg for k in ["skill", "tech", "stack", "language", "framework", "know"]
    ):
        cats = SkillCategory.objects.prefetch_related("skills").all()
        if cats:
            parts = [
                f"- **{c.name}**: {', '.join(s.name for s in c.skills.all())}"
                for c in cats
            ]
            return "Here are the technologies I work with:\n\n" + "\n".join(parts)

    if any(k in msg for k in ["project", "portfolio", "built", "work", "app"]):
        projs = Project.objects.all()
        if projs:
            parts = [f"- **{p.title}** ({p.tags})" for p in projs]
            return "Some of my key projects:\n\n" + "\n".join(parts)

    if any(
        k in msg
        for k in ["service", "package", "price", "cost", "rate", "hire", "pricing"]
    ):
        pkgs = ServicePackage.objects.all()
        if pkgs:
            parts = [
                f"- **{pkg.title}** ({pkg.price}) — Delivery: {pkg.delivery_time}"
                for pkg in pkgs
            ]
            return "Available service packages:\n\n" + "\n".join(parts)

    if any(
        k in msg
        for k in ["contact", "email", "phone", "reach", "whatsapp", "hire"]
    ):
        profile = Profile.objects.first()
        if profile:
            return (
                f"You can reach **{profile.name}** directly:\n"
                f"- **Email:** {profile.email}\n"
                f"- **Phone / WhatsApp:** {profile.phone}\n"
                f"- **Location:** {profile.location}"
            )

    if any(
        k in msg for k in ["education", "study", "degree", "college", "university"]
    ):
        profile = Profile.objects.first()
        if profile:
            return f"Education: **{profile.education}**"

    if any(k in msg for k in ["experience", "job", "career", "company"]):
        exps = Experience.objects.all()
        if exps:
            parts = []
            for e in exps:
                start = e.start_date.strftime("%b %Y") if e.start_date else ""
                end = (
                    "Present"
                    if e.is_current
                    else (e.end_date.strftime("%b %Y") if e.end_date else "")
                )
                parts.append(
                    f"- **{e.title}** {f'at {e.company}' if e.company else ''} ({start} – {end})"
                )
            return "Work experience:\n\n" + "\n".join(parts)

    return (
        "I'm Rajesh's portfolio assistant and I can only answer questions about "
        "his skills, projects, services, pricing, education, or contact details. "
        "Try asking: *What are your skills?*, *Show projects*, or *What services do you offer?*"
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def chat_bot(request):
    user_message = (request.data.get("message") or "").strip()
    if not user_message:
        return Response({"error": "Message is required."}, status=400)

    cache_key = "chat_" + hashlib.md5(user_message.lower().encode()).hexdigest()
    cached_reply = cache.get(cache_key)
    if cached_reply:
        return Response({"reply": cached_reply})

    context_text = _build_portfolio_context()
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    reply = None

    if api_key:
        try:
            import google.generativeai as genai

            genai.configure(api_key=api_key)

            system_prompt = (
                "You are the official portfolio assistant for Rajesh Kumar. "
                "Your ONLY job is to answer questions about Rajesh's background, skills, "
                "projects, services, pricing, education, and contact info using ONLY the data below.\n\n"
                "Rules:\n"
                "1. NEVER answer unrelated questions.\n"
                "2. Be concise, friendly, and professional.\n"
                "3. Give exact details from the data when asked about pricing/contact.\n"
                "4. Do not invent projects, skills, or prices.\n"
                "5. Return plain text or light Markdown only (**bold**, bullets). NEVER HTML tags.\n\n"
                f"PORTFOLIO DATA:\n{context_text}"
            )

            for model_name in ("gemini-2.0-flash", "gemini-1.5-flash"):
                try:
                    model = genai.GenerativeModel(model_name)
                    response = model.generate_content(
                        f"{system_prompt}\n\nUser question: {user_message}"
                    )
                    text = getattr(response, "text", "").strip()
                    if text:
                        reply = _clean_html(text)
                        break
                except Exception as model_err:
                    print(f"Gemini model {model_name} failed: {model_err}")

        except Exception as e:
            print(f"Gemini setup error: {e}")

    if not reply:
        reply = _offline_fallback_answer(user_message)

    cache.set(cache_key, reply, 60 * 30)
    return Response({"reply": reply})