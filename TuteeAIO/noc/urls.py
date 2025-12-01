from django.urls import path
from . import views

urlpatterns = [
    path('requests/', views.NOCRequestListView.as_view(), name='noc-requests-list'),
    path('requests/<str:pk>/', views.NOCRequestDetailView.as_view(), name='noc-requests-detail'),
    path('requests/<str:pk>/approve/', views.ApproveNOCView.as_view(), name='noc-approve'),
    path('requests/<str:pk>/reject/', views.RejectNOCView.as_view(), name='noc-reject'),
    path('departments/', views.DepartmentListView.as_view(), name='department-list'),
    path('request-types/', views.NOCRequestTypesView.as_view(), name='noc-request-types'),
]