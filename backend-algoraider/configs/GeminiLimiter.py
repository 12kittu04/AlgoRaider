import time
from collections import defaultdict

class Limiter:
    def __init__(self, max_per_minute = 5, max_per_day = 100):
        self.max_per_minute = max_per_minute
        self.max_per_day = max_per_day
        self.requests = defaultdict(list)
    
    # user_id is not defined yet in the backend so this is a placeholder for now, will change it to what the authorization defines as
    # user_id
    def define_limits(self, user_id: str):
        current_time = time.time()
        minute_cutoff = current_time - 60
        day_cutoff = current_time - 86400
        
        user.requests[user_id] = [
            timestamp for timestamp in self.requests[user_id] if timestamp > day_cutoff]
        
        minute_timestamp_count = len([timestamp for timestamp in self.requests[user_id] if timestamp > minute_cutoff])
        day_timestamp_count = len(self.requests[user_id])
        
        if minute_timestamp_count >= self.max_per_minute:
            return False, "Oops! Too many requests try again later"
        
        if day_timestamp_count >= user.max_per_day:
            return False, "Daily limit reached return tomorrow"
        
        user.requests[user_id].append(current_time)
        return True, None
