"""
设施管理系统
"""
import pygame

class Facility:
    def __init__(self, name, x, y, width, height, base_cost, quality_multiplier):
        self.name = name
        self.x = x
        self.y = y
        self.width = width
        self.height = height
        self.level = 1
        self.base_cost = base_cost
        self.quality_multiplier = quality_multiplier  # 每级质量提升倍数
        
        # 升级按钮
        self.upgrade_button_rect = pygame.Rect(
            x, y - 30, width, 25
        )
    
    def get_upgrade_cost(self):
        """获取升级费用"""
        return int(self.base_cost * (self.level ** 1.5))
    
    def get_quality_contribution(self):
        """获取质量贡献值"""
        return self.level * self.quality_multiplier
    
    def upgrade(self):
        """升级设施"""
        self.level += 1
    
    def is_point_in_upgrade_button(self, x, y):
        """检查点是否在升级按钮内"""
        return self.upgrade_button_rect.collidepoint(x, y)
    
    def render(self, screen, font):
        """渲染设施"""
        # 绘制设施主体
        color = (150, 100, 50) if self.level <= 2 else (200, 150, 100) if self.level <= 4 else (255, 200, 150)
        pygame.draw.rect(screen, color, (self.x, self.y, self.width, self.height))
        
        # 绘制边框
        pygame.draw.rect(screen, (100, 100, 100), (self.x, self.y, self.width, self.height), 2)
        
        # 绘制设施名称
        name_text = font.render(self.name, True, (0, 0, 0))
        name_rect = name_text.get_rect(center=(self.x + self.width // 2, self.y + self.height // 2))
        screen.blit(name_text, name_rect)
        
        # 绘制等级
        level_text = font.render(f"Lv.{self.level}", True, (0, 0, 0))
        level_rect = level_text.get_rect(center=(self.x + self.width // 2, self.y + self.height // 2 + 20))
        screen.blit(level_text, level_rect)
        
        # 绘制升级按钮
        button_color = (100, 200, 100) if self.level < 5 else (150, 150, 150)
        pygame.draw.rect(screen, button_color, self.upgrade_button_rect)
        pygame.draw.rect(screen, (0, 0, 0), self.upgrade_button_rect, 2)
        
        if self.level < 5:
            upgrade_text = font.render(f"升级 ¥{self.get_upgrade_cost()}", True, (0, 0, 0))
        else:
            upgrade_text = font.render("已满级", True, (0, 0, 0))
        upgrade_rect = upgrade_text.get_rect(center=self.upgrade_button_rect.center)
        screen.blit(upgrade_text, upgrade_rect)


class FacilityManager:
    def __init__(self, screen_width, screen_height):
        self.screen_width = screen_width
        self.screen_height = screen_height
        
        # 创建设施
        facility_width = 150
        facility_height = 100
        spacing = 200
        
        start_x = 100
        start_y = screen_height - 400
        
        self.facilities = [
            Facility("淋浴间", start_x, start_y, facility_width, facility_height, 100, 2.0),
            Facility("桑拿房", start_x + spacing, start_y, facility_width, facility_height, 200, 3.0),
            Facility("按摩浴缸", start_x + spacing * 2, start_y, facility_width, facility_height, 300, 4.0),
            Facility("休息区", start_x + spacing * 3, start_y, facility_width, facility_height, 150, 2.5),
        ]
        
        self.font = pygame.font.Font(None, 20)
    
    def get_quality_level(self):
        """获取总质量等级"""
        total_quality = sum(facility.get_quality_contribution() for facility in self.facilities)
        return total_quality / 10.0  # 归一化到0-10范围
    
    def handle_click(self, mouse_pos, game_manager):
        """处理点击设施"""
        mouse_x, mouse_y = mouse_pos
        
        for facility in self.facilities:
            if facility.is_point_in_upgrade_button(mouse_x, mouse_y):
                if facility.level < 5:
                    cost = facility.get_upgrade_cost()
                    if game_manager.upgrade_facility(facility, cost):
                        print(f"升级 {facility.name} 到等级 {facility.level}")
    
    def upgrade(self, facility):
        """升级指定设施"""
        facility.upgrade()
    
    def update(self, dt):
        """更新设施管理器"""
        pass  # 设施不需要每帧更新
    
    def render(self, screen):
        """渲染所有设施"""
        for facility in self.facilities:
            facility.render(screen, self.font)
