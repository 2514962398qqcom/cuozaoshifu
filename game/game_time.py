"""
游戏时间系统
"""
class GameTime:
    def __init__(self):
        self.hour = 9  # 从早上9点开始
        self.minute = 0
        self.day_length_seconds = 120  # 一天=2分钟（120秒）
        self.time_per_second = 60 / self.day_length_seconds  # 每秒相当于游戏中的分钟数
    
    def update(self, dt):
        """更新时间"""
        # 每秒增加time_per_second分钟
        self.minute += self.time_per_second * dt * 60
        
        if self.minute >= 60:
            self.hour += int(self.minute // 60)
            self.minute = self.minute % 60
        
        # 营业到晚上10点（22:00）
        if self.hour >= 22:
            self.hour = 22
            self.minute = 0
    
    def get_time_string(self):
        """获取时间字符串"""
        return f"{int(self.hour):02d}:{int(self.minute):02d}"
    
    def is_day_end(self):
        """检查是否一天结束"""
        return self.hour >= 22
    
    def reset_day(self):
        """重置到新的一天"""
        self.hour = 9
        self.minute = 0
