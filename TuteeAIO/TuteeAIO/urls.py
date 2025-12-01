"""
URL configuration for TuteeAIO project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from .api_views import APIOverviewView, student_dashboard_api, department_dashboard_api, hod_dashboard

urlpatterns = [
    path('', APIOverviewView.as_view(), name='api_overview'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/noc/', include('noc.urls')),
    path('api/dashboard/student/', student_dashboard_api, name='student_dashboard'),
    path('api/dashboard/department/', department_dashboard_api, name='department_dashboard'),
    path('api/dashboard/hod/', hod_dashboard, name='hod_dashboard'),
]

# Serve media files during development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
