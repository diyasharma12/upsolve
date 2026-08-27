from django.contrib import admin

from .models import Problem


@admin.register(Problem)
class ProblemAdmin(admin.ModelAdmin):
    list_display = ("problem_id", "name", "handle", "rating", "solved_at", "needs_revisit")
    list_filter = ("handle", "needs_revisit", "platform")
    search_fields = ("name", "problem_id")
