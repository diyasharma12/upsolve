from rest_framework import serializers

from .models import Problem


class ProblemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Problem
        fields = "__all__"
        read_only_fields = ("platform", "handle", "problem_id", "name", "url", "rating", "tags", "solved_at")
