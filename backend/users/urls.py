from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet,
    MeAPIView,
    RegistroAPIView,
    SoapCountryAPIView,
)

router = DefaultRouter()
router.register('users', UserViewSet, basename='users')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/me/', MeAPIView.as_view(), name='me'),
    path('register/', RegistroAPIView.as_view(), name='register'),
    path('soap/country/<str:code>/', SoapCountryAPIView.as_view(), name='soap-country'),
]
