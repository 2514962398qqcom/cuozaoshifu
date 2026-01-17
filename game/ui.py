"""
UI管理系统
"""
import pygame

class UIManager:
    def __init__(self, screen_width, screen_height):
        self.screen_width = screen_width
        self.screen_height = screen_height
        
        self.font = pygame.font.Font(None, 36)
        self.small_font = pygame.font.Font(None, 24)
    
    def handle_event(self, event):
        """处理UI事件"""
        pass  # 可以添加UI交互逻辑
    
    def render(self, screen, money, day, time_string, quality_level):
        """渲染UI"""
        # 绘制顶部信息栏
        info_bar_height = 60
        pygame.draw.rect(screen, (50, 50, 50), (0, 0, self.screen_width, info_bar_height))
        
        # 显示金钱
        money_text = self.font.render(f"资金: ¥{money}", True, (255, 215, 0))
        screen.blit(money_text, (20, 15))
        
        # 显示天数
        day_text = self.font.render(f"第 {day} 天", True, (255, 255, 255))
        day_rect = day_text.get_rect(center=(self.screen_width // 2, 30))
        screen.blit(day_text, day_rect)
        
        # 显示时间
        time_text = self.font.render(f"时间: {time_string}", True, (255, 255, 255))
        time_rect = time_text.get_rect(right=self.screen_width - 20, centery=30)
        screen.blit(time_text, time_rect)
        
        # 显示质量等级
        quality_text = self.small_font.render(f"服务质量: {quality_level:.1f}/10", True, (200, 200, 200))
        screen.blit(quality_text, (20, self.screen_height - 40))
        
        # 绘制提示信息
        tip_text = self.small_font.render("点击客户服务他们 | 点击设施上的按钮进行升级", True, (255, 255, 255))
        tip_rect = tip_text.get_rect(center=(self.screen_width // 2, self.screen_height - 40))
        screen.blit(tip_text, tip_rect)
