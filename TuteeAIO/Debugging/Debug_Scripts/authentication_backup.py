"""
Custom authentication backend for MongoDB
"""
from rest_framework.authentication import BaseAuthentication
from rest_framework import exceptions
from .models import AuthToken, User
from django.contrib.auth.models import AnonymousUser

class MongoTokenAuthentication(BaseAuthentication):
    """
    Token based authentication using MongoDB.
    
    Clients should authenticate by passing the token key in the "Authorization"
    HTTP header, prepended with the string "Token ".  For example:
    
        Authorization: Token 401f7ac837da42b97f613d789819ff93537bee6a
    """
    
    keyword = 'Token'
    model = AuthToken
    
    def authenticate(self, request):
        auth = self.get_authorization_header(request).split()
        
        if not auth or auth[0].lower() != self.keyword.lower().encode():
            return None
        
        if len(auth) == 1:
            msg = 'Invalid token header. No credentials provided.'
            raise exceptions.AuthenticationFailed(msg)
        elif len(auth) > 2:
            msg = 'Invalid token header. Token string should not contain spaces.'
            raise exceptions.AuthenticationFailed(msg)
        
        try:
            token = auth[1].decode()
        except UnicodeError:
            msg = 'Invalid token header. Token string should not contain invalid characters.'
            raise exceptions.AuthenticationFailed(msg)
        
        return self.authenticate_credentials(token)
    
    def authenticate_credentials(self, key):
        try:
            token = self.model.objects(key=key).first()
        except Exception:
            raise exceptions.AuthenticationFailed('Invalid token.')
        
        if not token:
            raise exceptions.AuthenticationFailed('Invalid token.')
        
        user = token.user
        if not user:
            raise exceptions.AuthenticationFailed('Token user does not exist.')
        
        if not user.is_active:
            raise exceptions.AuthenticationFailed('User inactive or deleted.')
        
        return (user, token)
    
    def get_authorization_header(self, request):
        """
        Return request's 'Authorization:' header, as a bytestring.
        """
        auth = request.META.get('HTTP_AUTHORIZATION', b'')
        if isinstance(auth, str):
            auth = auth.encode('iso-8859-1')
        return auth

class MongoUser:
    """
    Wrapper class to make MongoDB User compatible with Django's user system
    """
    def __init__(self, mongo_user):
        self.mongo_user = mongo_user
        self.id = str(mongo_user.id)
        self.pk = str(mongo_user.id)
        self.username = mongo_user.username
        self.email = mongo_user.email
        self.first_name = mongo_user.first_name
        self.last_name = mongo_user.last_name
        self.user_type = mongo_user.user_type
        self.is_active = mongo_user.is_active
        self.is_staff = mongo_user.is_staff
        self.is_superuser = mongo_user.is_superuser
        self.date_joined = mongo_user.date_joined
        self.last_login = mongo_user.last_login
    
    @property
    def is_authenticated(self):
        return True
    
    @property
    def is_anonymous(self):
        return False
    
    def __str__(self):
        return self.username
