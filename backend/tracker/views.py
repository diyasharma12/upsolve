from datetime import timedelta

from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Problem
from .serializers import ProblemSerializer
from .services.codeforces import CodeforcesError, fetch_solved_problems


class ProblemViewSet(viewsets.ModelViewSet):
    serializer_class = ProblemSerializer
    queryset = Problem.objects.all()

    def get_queryset(self):
        qs = super().get_queryset()
        params = self.request.query_params

        handle = params.get("handle")
        tag = params.get("tag")
        needs_revisit = params.get("needs_revisit")
        min_rating = params.get("min_rating")
        max_rating = params.get("max_rating")
        search = params.get("search")
        ordering = params.get("ordering")

        if handle:
            qs = qs.filter(handle=handle)
        if tag:
            qs = qs.filter(tags__contains=[tag])
        if needs_revisit is not None:
            qs = qs.filter(needs_revisit=needs_revisit.lower() == "true")
        if min_rating:
            qs = qs.filter(rating__gte=min_rating)
        if max_rating:
            qs = qs.filter(rating__lte=max_rating)
        if search:
            qs = qs.filter(name__icontains=search)
        if ordering:
            qs = qs.order_by(ordering)
        return qs


@api_view(["POST"])
def sync_handle(request):
    handle = (request.data.get("handle") or "").strip()
    if not handle:
        return Response({"error": "handle is required"}, status=400)

    try:
        solved = fetch_solved_problems(handle)
    except CodeforcesError as exc:
        return Response({"error": str(exc)}, status=400)

    created = updated = 0
    for item in solved:
        _, was_created = Problem.objects.update_or_create(
            platform="codeforces",
            handle=handle,
            problem_id=item["problem_id"],
            defaults={
                "name": item["name"],
                "url": item["url"],
                "rating": item["rating"],
                "tags": item["tags"],
                "solved_at": item["solved_at"],
            },
        )
        if was_created:
            created += 1
        else:
            updated += 1

    return Response({"created": created, "updated": updated, "total": len(solved)})


@api_view(["GET"])
def stats(request):
    handle = request.query_params.get("handle")
    qs = Problem.objects.all()
    if handle:
        qs = qs.filter(handle=handle)

    solved_dates = [dt.date() for dt in qs.values_list("solved_at", flat=True)]
    date_set = set(solved_dates)

    heatmap = {}
    for d in solved_dates:
        key = d.isoformat()
        heatmap[key] = heatmap.get(key, 0) + 1

    tag_counts = {}
    for tags in qs.values_list("tags", flat=True):
        for t in tags:
            tag_counts[t] = tag_counts.get(t, 0) + 1

    rating_counts = {}
    for r in qs.exclude(rating__isnull=True).values_list("rating", flat=True):
        bucket = str((r // 100) * 100)
        rating_counts[bucket] = rating_counts.get(bucket, 0) + 1

    current_streak = 0
    longest_streak = 0
    if date_set:
        today = timezone.now().date()
        cursor = today if today in date_set else today - timedelta(days=1)
        while cursor in date_set:
            current_streak += 1
            cursor -= timedelta(days=1)

        streak = 1
        longest_streak = 1
        sorted_dates = sorted(date_set)
        for i in range(1, len(sorted_dates)):
            if (sorted_dates[i] - sorted_dates[i - 1]).days == 1:
                streak += 1
                longest_streak = max(longest_streak, streak)
            else:
                streak = 1

    return Response(
        {
            "total_solved": qs.count(),
            "heatmap": heatmap,
            "tag_distribution": tag_counts,
            "rating_distribution": rating_counts,
            "current_streak": current_streak,
            "longest_streak": longest_streak,
            "needs_revisit_count": qs.filter(needs_revisit=True).count(),
        }
    )
