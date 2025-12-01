"""
Custom middleware for TuteeAIO project
"""

from django.utils.deprecation import MiddlewareMixin
from django.views.decorators.csrf import csrf_exempt


class CSRFExemptAPIMiddleware(MiddlewareMixin):
    """
    Middleware to exempt API endpoints from CSRF validation
    """
    def process_view(self, request, view_func, view_args, view_kwargs):
        # Exempt all API endpoints from CSRF validation
        if request.path.startswith('/api/'):
            setattr(request, '_dont_enforce_csrf_checks', True)
        return None
