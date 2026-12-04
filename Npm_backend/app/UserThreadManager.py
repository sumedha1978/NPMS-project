import threading
import time
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional

class UserThreadManager:
    def __init__(self, inactivity_timeout: int = 3600):
        """
        Thread-safe manager for user processing threads.
        
        Args:
            inactivity_timeout: Seconds before inactive users are auto-removed (default: 1 hour)
        """
        self.active_users: Dict[str, datetime] = {}  # {user_id: last_activity_time}
        self.lock = threading.Lock()
        self.inactivity_timeout = inactivity_timeout
        self.stop_events: Dict[str, threading.Event] = {}
        self._shutdown_event = threading.Event()
        
        # Start cleanup thread
        self.cleanup_thread = threading.Thread(
            target=self._cleanup_inactive_users,
            daemon=True,
            name="UserCleanupThread"
        )
        self.cleanup_thread.start()

    def add_user(self, user_id: str) -> None:
        """Add/update a user with current timestamp."""
        with self.lock:
            self.active_users[str(user_id)] = datetime.now()
            logging.info(f"➕ Added/updated user {user_id}")

    def remove_user(self, user_id: str) -> bool:
        """Remove a user and return success status."""
        with self.lock:
            user_id = str(user_id)
            if user_id in self.active_users:
                del self.active_users[user_id]
                logging.info(f"➖ Removed user {user_id}")
                return True
            return False

    def get_active_users(self) -> List[str]:
        """Get list of active user IDs."""
        with self.lock:
            return list(self.active_users.keys())

    def get_or_create_stop_event(self, user_id: str) -> threading.Event:
        """Get or create a stop event for a user."""
        with self.lock:
            user_id = str(user_id)
            if user_id not in self.stop_events:
                self.stop_events[user_id] = threading.Event()
            return self.stop_events[user_id]

    def set_stop_event(self, user_id: str) -> bool:
        """Signal stop for a user. Returns True if event existed."""
        with self.lock:
            user_id = str(user_id)
            if user_id in self.stop_events:
                self.stop_events[user_id].set()
                return True
            return False

    def clear_stop_event(self, user_id: str) -> None:
        """Clear and remove a user's stop event."""
        with self.lock:
            user_id = str(user_id)
            if user_id in self.stop_events:
                self.stop_events[user_id].clear()
                del self.stop_events[user_id]

    def cleanup_user_resources(self, user_id: str) -> bool:
        """
        Complete cleanup for a user.
        Returns True if all resources were cleaned up.
        """
        user_id = str(user_id)
        success = True
        
        # Remove from active users
        if not self.remove_user(user_id):
            success = False
        
        # Clear stop event
        self.clear_stop_event(user_id)
        
        logging.info(f"🧹 Cleaned up resources for {user_id}")
        return success

    def shutdown(self) -> None:
        """Clean shutdown of all resources."""
        self._shutdown_event.set()
        self.cleanup_thread.join(timeout=5.0)
        
        # Clean up all users
        with self.lock:
            for user_id in list(self.active_users.keys()):
                self.cleanup_user_resources(user_id)

    def _cleanup_inactive_users(self) -> None:
        """Background thread to auto-remove inactive users."""
        while not self._shutdown_event.is_set():
            time.sleep(60)  # Check every minute
            
            with self.lock:
                now = datetime.now()
                to_remove = [
                    user_id for user_id, last_active in self.active_users.items()
                    if (now - last_active) > timedelta(seconds=self.inactivity_timeout)
                ]
                
                for user_id in to_remove:
                    logging.info(f"🕒 Auto-removing inactive user {user_id}")
                    self.set_stop_event(user_id)
                    self.remove_user(user_id)

# Global instance
user_thread_manager = UserThreadManager(inactivity_timeout=3600)

# Register cleanup at exit
import atexit
atexit.register(user_thread_manager.shutdown)