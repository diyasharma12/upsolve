from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ProblemViewSet, stats, sync_handle

router = DefaultRouter()
router.register("problems", ProblemViewSet, basename="problem")

urlpatterns = [
    path("sync/", sync_handle, name="sync"),
    path("stats/", stats, name="stats"),
    path("", include(router.urls)),
]
