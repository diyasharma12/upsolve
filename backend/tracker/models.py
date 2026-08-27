from django.db import models


class Problem(models.Model):
    PLATFORM_CHOICES = [("codeforces", "Codeforces")]

    platform = models.CharField(max_length=20, choices=PLATFORM_CHOICES, default="codeforces")
    handle = models.CharField(max_length=64)
    problem_id = models.CharField(max_length=32)
    name = models.CharField(max_length=255)
    url = models.URLField()
    rating = models.IntegerField(null=True, blank=True)
    tags = models.JSONField(default=list, blank=True)
    solved_at = models.DateTimeField()

    needs_revisit = models.BooleanField(default=False)
    revisit_note = models.TextField(blank=True, default="")
    next_review_date = models.DateField(null=True, blank=True)
    reviewed_count = models.IntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("platform", "handle", "problem_id")
        ordering = ["-solved_at"]

    def __str__(self):
        return f"{self.problem_id} {self.name}"
