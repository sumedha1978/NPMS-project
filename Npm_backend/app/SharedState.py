import queue
from collections import defaultdict
import threading

# === RUNTIME QUEUE ===
queues_by_user = defaultdict(lambda: queue.Queue(maxsize=10))   # one que for each user  (As of now 5 users)
active_threads = {}   # {user_id: {'thread': Thread, 'stop_event': Event}}
data_buffers = defaultdict(list)  # For storing user-specific data buffers