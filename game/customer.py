"""
客户系统
"""
import pygame
import random
import math

class Customer:
    def __init__(self, x, y, screen_width, screen_height):
        self.x = x
        self.y = y
        self.target_x = x
        self.target_y = y
        self.screen_width = screen_width
        self.screen_height = screen_height
        
        # 客户属性
        self.type = random.choice(["普通", "VIP", "家庭"])
        self.satisfaction = random.uniform(0.8, 1.2)  # 满意度系数
        self.speed = random.uniform(1, 2)
        
        # 客户状态
        self.is_served = False
        self.waiting_time = 0
        self.max_waiting_time = random.uniform(5, 15)  # 最大等待时间（秒）
        
        # 视觉属性
        self.color = self._get_color_by_type()
        self.size = 20
    
    def _get_color_by_type(self):
        """根据客户类型返回颜色"""
        colors = {
            "普通": (100, 150, 200),
            "VIP": (255, 215, 0),
            "家庭": (255, 192, 203)
        }
        return colors.get(self.type, (100, 150, 200))
    
    def update(self, dt):
        """更新客户状态"""
        if not self.is_served:
            # 移动向目标位置
            dx = self.target_x - self.x
            dy = self.target_y - self.y
            distance = math.sqrt(dx*dx + dy*dy)
            
            if distance > 1:
                self.x += (dx / distance) * self.speed
                self.y += (dy / distance) * self.speed
            
            # 更新等待时间
            self.waiting_time += dt
            
            # 等待太久会离开
            if self.waiting_time > self.max_waiting_time:
                return "leave"
        
        return "ok"
    
    def render(self, screen):
        """渲染客户"""
        # 绘制客户（简单的圆形）
        pygame.draw.circle(screen, self.color, (int(self.x), int(self.y)), self.size)
        
        # 绘制客户类型标签
        font = pygame.font.Font(None, 18)
        text = font.render(self.type, True, (0, 0, 0))
        text_rect = text.get_rect(center=(int(self.x), int(self.y) - 30))
        screen.blit(text, text_rect)
        
        # 如果是VIP，绘制特殊标记
        if self.type == "VIP":
            pygame.draw.circle(screen, (255, 215, 0), (int(self.x), int(self.y)), self.size + 2, 2)


class CustomerManager:
    def __init__(self, screen_width, screen_height):
        self.screen_width = screen_width
        self.screen_height = screen_height
        self.customers = []
        self.spawn_timer = 0
        self.spawn_interval = 3.0  # 每3秒生成一个客户
        self.customer_id = 0
    
    def update(self, dt, game_manager):
        """更新客户管理器"""
        # 生成新客户
        self.spawn_timer += dt
        if self.spawn_timer >= self.spawn_interval and len(self.customers) < 5:
            self._spawn_customer(game_manager)
            self.spawn_timer = 0
            # 根据设施等级调整生成间隔（设施越好，客户来得越快）
            quality = game_manager.facility_manager.get_quality_level()
            self.spawn_interval = max(1.0, 5.0 - quality * 0.3)
        
        # 更新所有客户
        customers_to_remove = []
        for customer in self.customers:
            result = customer.update(dt)
            if result == "leave":
                customers_to_remove.append(customer)
        
        # 移除离开的客户
        for customer in customers_to_remove:
            self.customers.remove(customer)
    
    def _spawn_customer(self, game_manager):
        """生成新客户"""
        # 在右侧生成客户
        x = self.screen_width - 50
        y = random.randint(100, self.screen_height - 250)
        
        customer = Customer(x, y, self.screen_width, self.screen_height)
        # 设置目标位置（浴室入口）
        customer.target_x = self.screen_width // 2
        customer.target_y = self.screen_height - 300
        
        self.customers.append(customer)
        self.customer_id += 1
    
    def handle_click(self, mouse_pos, game_manager):
        """处理点击客户"""
        mouse_x, mouse_y = mouse_pos
        
        for customer in self.customers[:]:  # 使用切片复制列表
            if not customer.is_served:
                # 检查是否点击到客户
                distance = math.sqrt((customer.x - mouse_x)**2 + (customer.y - mouse_y)**2)
                if distance < customer.size + 10:
                    # 服务客户
                    income = game_manager.serve_customer(customer)
                    customer.is_served = True
                    
                    # 客户离开
                    customer.target_x = self.screen_width + 50
                    
                    # 显示收益提示（可以后续改进）
                    print(f"服务客户，获得 {income} 元")
    
    def render(self, screen):
        """渲染所有客户"""
        for customer in self.customers:
            customer.render(screen)
    
    def reset_day(self):
        """重置一天"""
        self.customers.clear()
        self.spawn_timer = 0
