from django import forms
from django.contrib import admin
from .models import (
    Profile,
    SocialLink,
    Project,
    ProjectImage,
    SkillCategory,
    Skill,
    ContactMessage,
    Experience,
    ServicePackage,
    FAQ,
    ServiceContact,
)


# ==========================================
# 1. Custom Field for Django 5.0+ Multi-Upload
# ==========================================
class MultipleFileInput(forms.ClearableFileInput):
    allow_multiple_selected = True


class MultipleFileField(forms.FileField):
    def __init__(self, *args, **kwargs):
        kwargs.setdefault("widget", MultipleFileInput())
        super().__init__(*args, **kwargs)

    def clean(self, data, initial=None):
        single_file_clean = super().clean
        if isinstance(data, (list, tuple)):
            result = [single_file_clean(d, initial) for d in data if d]
        else:
            result = [single_file_clean(data, initial)] if data else []
        return result


# ==========================================
# 2. Project Admin (with multi-image gallery)
# ==========================================
class ProjectAdminForm(forms.ModelForm):
    multiple_images = MultipleFileField(
        label="Upload Multiple Gallery Images",
        required=False,
        help_text="Hold CTRL (Windows) or CMD (Mac) to select multiple images at once."
    )

    class Meta:
        model = Project
        fields = '__all__'


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 0


# ==========================================
# 3. Profile / Social / Project
# ==========================================
@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('name', 'title', 'email', 'location')
    search_fields = ('name', 'title')


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    form = ProjectAdminForm
    list_display = ('title', 'demo_link', 'source_link')
    search_fields = ('title', 'tags', 'description')
    list_filter = ('tags',)
    inlines = [ProjectImageInline]

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)

        images = request.FILES.getlist('multiple_images')
        for image in images:
            ProjectImage.objects.create(project=obj, image=image)


@admin.register(SocialLink)
class SocialLinkAdmin(admin.ModelAdmin):
    list_display = ('platform', 'url')
    search_fields = ('platform',)


# ==========================================
# 4. Skills (NEW: Category with inline skills)
# ==========================================
class SkillInline(admin.TabularInline):
    model = Skill
    extra = 1
    fields = ('name', 'order')
    ordering = ('order', 'id')


@admin.register(SkillCategory)
class SkillCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon', 'order')
    list_editable = ('icon', 'order')
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ('name',)
    inlines = [SkillInline]


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'order')
    list_filter = ('category',)
    list_editable = ('category', 'order')
    search_fields = ('name', 'category__name')
    autocomplete_fields = ('category',)


# ==========================================
# 5. Contact / Services / FAQ
# ==========================================
@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'subject', 'created_at')
    search_fields = ('name', 'email', 'subject', 'message')
    list_filter = ('created_at',)
    readonly_fields = ('name', 'email', 'subject', 'message', 'created_at')

    def has_add_permission(self, request):
        return False



@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin):
    list_display = ('title', 'company', 'start_date', 'end_date', 'location', 'order')
    list_editable = ('order',)
    search_fields = ('title', 'company', 'location', 'skills')
    list_filter = ('end_date',)


admin.site.register(ServicePackage)
admin.site.register(FAQ)
admin.site.register(ServiceContact)