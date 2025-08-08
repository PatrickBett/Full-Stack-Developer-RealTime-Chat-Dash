from django.urls import path
from . import views

urlpatterns = [
    path('api/messages/', views.get_messages, name='get_messages'),
    path('api/ws/chat/', views.sse_chat_stream, name='sse_chat_stream'),
]
