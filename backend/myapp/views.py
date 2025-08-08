import json
import time
from django.http import JsonResponse, StreamingHttpResponse
from django.views.decorators.http import require_GET
from django.views.decorators.csrf import csrf_exempt

# Sample data - last 5 messages
MESSAGES = [
    {"id": 1, "user": "Alice", "message": "Hey team, morning!", "timestamp": "2025-07-29T08:01:00Z"},
    {"id": 2, "user": "Bob", "message": "Morning Alice!", "timestamp": "2025-07-29T08:01:15Z"},
    {"id": 3, "user": "Charlie", "message": "Anyone up for lunch later?", "timestamp": "2025-07-29T08:02:00Z"},
    {"id": 4, "user": "Alice", "message": "Count me in.", "timestamp": "2025-07-29T08:02:10Z"},
    {"id": 5, "user": "Bob", "message": "Same here!", "timestamp": "2025-07-29T08:02:20Z"},
]

varOcg = "This is a variable named varOcg"

@require_GET
def get_messages(request):
    return JsonResponse(MESSAGES, safe=False)


# __define-ocg__ - SSE streaming of messages and typing events
@csrf_exempt
def sse_chat_stream(request):
    def event_stream():
        # Simulate typing and message events every few seconds
        yield "retry: 10000\n\n"  # reconnection time

        yield 'event: typing\ndata: {"user": "Charlie", "typing": true}\n\n'
        time.sleep(3)
        yield 'event: typing\ndata: {"user": "Charlie", "typing": false}\n\n'

        yield 'event: message\ndata: {"id": 6, "user": "Charlie", "message": "I am here!", "timestamp": "2025-07-29T08:05:00Z"}\n\n'
        time.sleep(4)

        yield 'event: typing\ndata: {"user": "Alice", "typing": true}\n\n'
        time.sleep(2)
        yield 'event: typing\ndata: {"user": "Alice", "typing": false}\n\n'
        
        yield 'event: message\ndata: {"id": 7, "user": "Alice", "message": "Great to see you!", "timestamp": "2025-07-29T08:07:00Z"}\n\n'
        time.sleep(5)

    response = StreamingHttpResponse(event_stream(), content_type="text/event-stream")
    response['Cache-Control'] = 'no-cache'
    return response
