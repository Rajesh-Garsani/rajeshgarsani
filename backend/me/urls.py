from django.urls import path
from . import views
from .views import chat_bot

urlpatterns = [
    # Change 'api/projects/' to 'api/portfolio-data/'
    path('api/portfolio-data/', views.portfolio_data, name='portfolio_data'),
    path('api/contact/', views.submit_contact, name='submit_contact'),
    path('api/chat/', chat_bot, name='chat_bot'),
    path('api/service-contact/', views.submit_service_contact, name='submit_service_contact'),


]