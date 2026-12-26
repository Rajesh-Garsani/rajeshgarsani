from rest_framework import serializers
from .models import (
    Profile,
    Project,
    ProjectImage,
    SkillCategory,
    Skill,
    SocialLink,
    ServicePackage,
    FAQ,
    ServiceContact,
    Experience,
)


# ==========================================
# Project Gallery + Project
# ==========================================
class ProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectImage
        fields = ['id', 'image']


class ProjectSerializer(serializers.ModelSerializer):
    gallery_images = ProjectImageSerializer(many=True, read_only=True)
    tags_list = serializers.ReadOnlyField(source='get_tags_list')

    class Meta:
        model = Project
        fields = '__all__'


# ==========================================
# Profile & Social Links
# ==========================================
class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = '__all__'


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = '__all__'


# ==========================================
# Skills (Category -> nested Skills)
# ==========================================
class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name', 'order']


class SkillCategorySerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)

    class Meta:
        model = SkillCategory
        fields = ['id', 'name', 'slug', 'icon', 'description', 'order', 'skills']


# ==========================================
# Service Packages & FAQ
# ==========================================
class ServicePackageSerializer(serializers.ModelSerializer):
    features_list = serializers.ReadOnlyField(source='get_features_list')

    class Meta:
        model = ServicePackage
        fields = '__all__'


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = '__all__'


# ==========================================
# Service Contact
# ==========================================
class ServiceContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceContact
        fields = '__all__'


class ExperienceSerializer(serializers.ModelSerializer):
    skills_list = serializers.ReadOnlyField(source='get_skills_list')
    is_current = serializers.ReadOnlyField()

    class Meta:
        model = Experience
        fields = '__all__'