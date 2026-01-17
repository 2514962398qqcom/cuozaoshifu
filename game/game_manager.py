"""
游戏管理器 - 负责游戏的主要逻辑
"""
import pygame
from .customer import Customer, CustomerManager
from .facility import Facility, FacilityManager
from .ui import UIManager
from .game_time import GameTime

class GameManager:
    def __init__(self, screen_width, screen_height):
        self.screen_width = screen_width
        self.screen_height = screen_height
        
        # 游戏状态
        self.money = 500  # 初始资金
        self.day = 1
        
        # 游戏系统
        self.game_time = GameTime()
        self.customer_manager = CustomerManager(screen_width, screen_height)
        self.facility_manager = FacilityManager(screen_width, screen_height)
        self.ui_manager = UIManager(screen_width, screen_height)
        
        # 字体
        self.font = pygame.font.Font(None, 36)
        self.small_font = pygame.font.Font(None, 24)
    
    def handle_event(self, event):
        """处理游戏事件"""
        if event.type == pygame.MOUSEBUTTONDOWN:
            mouse_pos = pygame.mouse.get_pos()
            
            # 检查是否点击客户
            self.customer_manager.handle_click(mouse_pos, self)
            
            # 检查是否点击设施升级按钮
            self.facility_manager.handle_click(mouse_pos, self)
        
        # UI事件处理
        self.ui_manager.handle_event(event)
    
    def update(self):
        """更新游戏状态"""
        dt = 1/60.0  # 假设60FPS
        
        # 更新时间
        self.game_time.update(dt)
        
        # 更新客户
        self.customer_manager.update(dt, self)
        
        # 更新设施
        self.facility_manager.update(dt)
        
        # 每天结束时结算
        if self.game_time.is_day_end():
            self.end_day()
    
    def serve_customer(self, customer):
        """服务客户，获得收益"""
        # 根据设施等级计算基础收益
        base_income = 50
        quality_multiplier = self.facility_manager.get_quality_level() / 10.0
        
        # 计算实际收益
        income = int(base_income * (1 + quality_multiplier) * customer.satisfaction)
        
        self.money += income
        return income
    
    def upgrade_facility(self, facility, cost):
        """升级设施"""
        if self.money >= cost:
            self.money -= cost
            self.facility_manager.upgrade(facility)
            return True
        return False
    
    def end_day(self):
        """结束一天"""
        self.day += 1
        self.game_time.reset_day()
        self.customer_manager.reset_day()
    
    def render(self, screen):
        """渲染游戏画面"""
        # 绘制背景（浴室场景）
        self._draw_background(screen)
        
        # 绘制设施
        self.facility_manager.render(screen)
        
        # 绘制客户
        self.customer_manager.render(screen)
        
        # 绘制UI
        self.ui_manager.render(screen, self.money, self.day, 
                               self.game_time.get_time_string(),
                               self.facility_manager.get_quality_level())
    
    def _draw_background(self, screen):
        """绘制游戏背景"""
        # 绘制地面
        pygame.draw.rect(screen, (139, 139, 139), 
                        (0, self.screen_height - 200, self.screen_width, 200))
        
        # 绘制墙面
        pygame.draw.rect(screen, (192, 192, 192), 
                        (0, 0, self.screen_width, self.screen_height - 200))
