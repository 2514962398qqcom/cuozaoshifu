"""
洗浴天堂 - 模拟经营游戏
主程序入口
"""
import pygame
import sys
from game.game_manager import GameManager

def main():
    pygame.init()
    
    # 游戏窗口设置
    SCREEN_WIDTH = 1024
    SCREEN_HEIGHT = 768
    screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
    pygame.display.set_caption("洗浴天堂 - 模拟经营游戏")
    
    clock = pygame.time.Clock()
    
    # 创建游戏管理器
    game_manager = GameManager(SCREEN_WIDTH, SCREEN_HEIGHT)
    
    running = True
    while running:
        # 事件处理
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            else:
                game_manager.handle_event(event)
        
        # 游戏更新
        game_manager.update()
        
        # 渲染
        screen.fill((135, 206, 250))  # 天蓝色背景
        game_manager.render(screen)
        pygame.display.flip()
        
        # 控制帧率
        clock.tick(60)
    
    pygame.quit()
    sys.exit()

if __name__ == "__main__":
    main()
