/**
 * 搓澡小游戏
 * 根据设计文档重新制作
 */

// 工具类型
const ToolType = {
    NORMAL: 'normal',        // 正常（搓澡）
    SALT_SCRUB: 'salt_scrub', // 盐搓
    BACK_MASSAGE: 'back_massage'  // 敲背
};

// NPC类
class NPC {
    constructor() {
        this.color = `hsl(${Math.random() * 60 + 10}, 70%, 50%)`; // 肤色
        this.tolerance = 3; // 耐受度（初始为3）
        this.needsSaltScrub = false; // 是否需要盐搓
        this.saltScrubRequestShown = false; // 是否已显示盐搓需求文字
        this.needsBackMassage = false; // 是否需要敲背
        this.backMassageRequestShown = false; // 是否已显示敲背需求文字
        this.backMassageRequestTimer = 0; // 敲背需求文字显示计时器
        this.needsWaterShown = false; // 是否显示"需要冲水"文字
        this.painShown = false; // 是否显示"痛！"文字
        this.painShownSinceClick = false; // 是否在点击后显示"痛！"
        this.comfortShown = false; // 是否显示"爽！"文字
        this.comfortTimer = 0; // "爽！"文字显示计时器
        this.comfortDuration = 0.8; // "爽！"文字显示持续时间（0.8秒）
        
        // NPC身体部位位置（相对坐标，以身体中心为原点）
        // 调整位置避免重叠，身体在中心，其他部位围绕身体
        // 人物大小（约2.2倍）
        const scale = 2.2;
        this.bodyParts = {
            head: { x: 0, y: -80 * scale, width: 50 * scale, height: 50 * scale }, // 头部在身体上方
            torso: { x: -50 * scale, y: -100, width: 100 * scale, height: 288 }, // 身体中心，y=-100，高度288
            leftArm: { x: -80 * scale, y: -40 * scale, width: 68, height: 188 }, // 左臂在身体左侧，宽度68，高度188
            rightArm: { x: 45 * scale, y: -40 * scale, width: 68, height: 188 }, // 右臂在身体右侧，宽度68，高度188
            leftLeg: { x: -40 * scale, y: 80 * scale, width: 35 * scale, height: 100 * scale }, // 左腿在身体下方左侧
            rightLeg: { x: 5 * scale, y: 80 * scale, width: 35 * scale, height: 100 * scale } // 右腿在身体下方右侧
        };
        
        // 污垢方块系统
        this.dirtBlocks = [];
        this.initDirtBlocks();
    }
    
    // 根据概率生成污垢层数：1层60%，2层20%，3层15%，4层3%，5层2%
    generateDirtLayers() {
        const rand = Math.random() * 100;
        if (rand < 60) return 1;      // 60%
        if (rand < 80) return 2;      // 20%
        if (rand < 95) return 3;      // 15%
        if (rand < 98) return 4;      // 3%
        return 5;                     // 2%
    }
    
    initDirtBlocks() {
        // 背部（身体躯干）：最多100个方块 - 均匀网格分布，覆盖满身体
        const torso = this.bodyParts.torso;
        const torsoRows = 10; // 10行
        const torsoCols = 10; // 10列，总共100个方块
        
        // 计算方块大小，确保覆盖满身体部位，没有缝隙，全部相连
        const torsoCellWidth = torso.width / torsoCols;
        const torsoCellHeight = torso.height / torsoRows;
        
        // 方块从左上角开始，完全填满单元格，没有缝隙
        const torsoStartX = torso.x;
        const torsoStartY = torso.y;
        
        for (let row = 0; row < torsoRows; row++) {
            for (let col = 0; col < torsoCols; col++) {
                const x = torsoStartX + col * torsoCellWidth;
                const y = torsoStartY + row * torsoCellHeight;
                const layers = this.generateDirtLayers(); // 根据概率生成层数
                this.dirtBlocks.push({
                    part: 'torso',
                    x: x + torsoCellWidth / 2, // 中心点x坐标
                    y: y + torsoCellHeight / 2, // 中心点y坐标
                    width: torsoCellWidth, // 方块宽度
                    height: torsoCellHeight, // 方块高度
                    active: true,
                    cooldown: 0, // 去除冷却时间（秒）
                    layers: layers, // 污垢层数：1-5层随机
                    maxLayers: layers // 最大层数
                });
            }
        }
        
        // 手部（左右臂）：最多50个方块（每个手臂25个）- 均匀网格分布，覆盖满手臂
        const armParts = [
            { name: 'leftArm', part: this.bodyParts.leftArm },
            { name: 'rightArm', part: this.bodyParts.rightArm }
        ];
        
        const armRows = 5; // 5行
        const armCols = 5; // 5列，总共25个方块（每个手臂），两个手臂共50个
        
        armParts.forEach(arm => {
            // 计算方块大小，确保覆盖满手臂，没有缝隙，全部相连
            const armCellWidth = arm.part.width / armCols;
            const armCellHeight = arm.part.height / armRows;
            
            // 方块从左上角开始，完全填满单元格，没有缝隙
            const armStartX = arm.part.x;
            const armStartY = arm.part.y;
            
            for (let row = 0; row < armRows; row++) {
                for (let col = 0; col < armCols; col++) {
                    const x = armStartX + col * armCellWidth;
                    const y = armStartY + row * armCellHeight;
                    const layers = this.generateDirtLayers(); // 根据概率生成层数
                    this.dirtBlocks.push({
                        part: arm.name,
                        x: x + armCellWidth / 2, // 中心点x坐标
                        y: y + armCellHeight / 2, // 中心点y坐标
                        width: armCellWidth, // 方块宽度
                        height: armCellHeight, // 方块高度
                        active: true,
                        cooldown: 0, // 去除冷却时间（秒）
                        layers: layers, // 污垢层数：1-5层随机
                        maxLayers: layers // 最大层数
                    });
                }
            }
        });
        
        // 腿部（左右腿）：最多50个方块（每个腿部25个）- 均匀网格分布，覆盖满腿部
        const legParts = [
            { name: 'leftLeg', part: this.bodyParts.leftLeg },
            { name: 'rightLeg', part: this.bodyParts.rightLeg }
        ];
        
        const legRows = 5; // 5行
        const legCols = 5; // 5列，总共25个方块（每个腿部），两个腿部共50个
        
        legParts.forEach(leg => {
            // 计算方块大小，确保覆盖满腿部，没有缝隙，全部相连
            const legCellWidth = leg.part.width / legCols;
            const legCellHeight = leg.part.height / legRows;
            
            // 方块从左上角开始，完全填满单元格，没有缝隙
            const legStartX = leg.part.x;
            const legStartY = leg.part.y;
            
            for (let row = 0; row < legRows; row++) {
                for (let col = 0; col < legCols; col++) {
                    const x = legStartX + col * legCellWidth;
                    const y = legStartY + row * legCellHeight;
                    const layers = this.generateDirtLayers(); // 根据概率生成层数
                    this.dirtBlocks.push({
                        part: leg.name,
                        x: x + legCellWidth / 2, // 中心点x坐标
                        y: y + legCellHeight / 2, // 中心点y坐标
                        width: legCellWidth, // 方块宽度
                        height: legCellHeight, // 方块高度
                        active: true,
                        cooldown: 0, // 去除冷却时间（秒）
                        layers: layers, // 污垢层数：1-5层随机
                        maxLayers: layers // 最大层数
                    });
                }
            }
        });
    }
    
    getRemainingLayers() {
        // 返回剩余的总层数（所有活动方块的层数之和）
        return this.dirtBlocks
            .filter(block => block.active)
            .reduce((sum, block) => sum + (block.layers || 0), 0);
    }
    
    getTotalLayers() {
        // 返回总层数（所有方块的最大层数之和）
        return this.dirtBlocks
            .reduce((sum, block) => sum + (block.maxLayers || 0), 0);
    }
    
    isClean() {
        return this.dirtBlocks.every(block => !block.active);
    }
}

// 搓澡系统
class ScrubbingSystem {
    constructor() {
        this.currentTool = ToolType.NORMAL;
        this.handX = 0;
        this.handY = 0;
        this.lastHandX = 0;
        this.lastHandY = 0;
        this.isDragging = false;
        this.scrubSpeed = 0; // 搓澡速度（像素/秒）
        this.lastSpeedUpdateTime = 0; // 上次速度更新时间
        this.lastScrubTime = 0;
        
        // 速度检查系统（每0.2秒判断一次）
        this.speedCheckTimer = 0; // 速度检查计时器
        this.speedCheckInterval = 0.2; // 检查间隔：0.2秒
        this.isLocked = false; // 是否被锁定（速度过快时）
        this.lockTimer = 0; // 锁定计时器
        this.lockDuration = 0.5; // 锁定持续时间：0.5秒
        this.lockedHandX = 0; // 锁定时的鼠标X位置
        this.lockedHandY = 0; // 锁定时的鼠标Y位置
        
        // 敲背系统
        this.backMassageTargets = []; // 敲背目标点
        this.backMassageTimer = 0;
        this.backMassageActive = false;
        this.backMassageTargetCount = 0; // 已生成的目标数量
        this.backMassageTargetInterval = 0.5; // 生成目标的间隔（秒）
        this.backMassageMinTargets = 10; // 最少目标数
        this.backMassageMaxTargets = 20; // 最多目标数
        this.backMassageTotalTargets = 0; // 总目标数
        this.backMassageCompleted = false; // 敲背是否完成
        this.backMassageEndTimer = 0; // 敲背结束计时器
        this.backMassageEndDelay = 1.0; // 全部完成后1秒才结束
        
        // 盐搓系统
        this.saltBlocks = []; // 盐搓方块
        this.saltScrubActive = false; // 盐搓是否激活
        this.saltScrubFullyRubbed = false; // 盐搓是否已全部涂满
        this.saltScrubWaterUsed = false; // 是否已使用水桶
        this.saltScrubBlocksCleared = false; // 矩形是否已清除
        this.saltScrubEndTimer = 0; // 盐搓结束计时器
        this.saltScrubEndDelay = 0.5; // 矩形消失后0.5秒才结束
        
        // 水桶动画
        this.waterParticles = [];
        
        // 手部图片（根据工具模式变化）
        this.handImages = {
            [ToolType.NORMAL]: null,
            [ToolType.SALT_SCRUB]: null,
            [ToolType.BACK_MASSAGE]: null
        };
        this.loadHandImages();
    }
    
    loadHandImages() {
        // 加载手部图片
        this.handImages[ToolType.NORMAL] = new Image();
        this.handImages[ToolType.NORMAL].src = 'test/img/cuozaojin.png';
        
        this.handImages[ToolType.SALT_SCRUB] = new Image();
        this.handImages[ToolType.SALT_SCRUB].src = 'test/img/yan.png';
        
        this.handImages[ToolType.BACK_MASSAGE] = new Image();
        this.handImages[ToolType.BACK_MASSAGE].src = 'test/img/qiao.png';
    }
    
    update(dt, npc, mouseX, mouseY, canvasWidth = 1280, canvasHeight = 720) {
        // 更新锁定状态
        if (this.isLocked) {
            this.lockTimer += dt;
            if (this.lockTimer >= this.lockDuration) {
                // 锁定时间到，解除锁定
                this.isLocked = false;
                this.lockTimer = 0;
                // 重置速度检查计时器
                this.speedCheckTimer = 0;
            } else {
                // 锁定期间，保持鼠标位置不变
                this.handX = this.lockedHandX;
                this.handY = this.lockedHandY;
                return; // 锁定期间不处理其他逻辑
            }
        }
        
        // 正常更新鼠标位置
        this.handX = mouseX;
        this.handY = mouseY;
        
        if (this.isDragging && this.currentTool === ToolType.NORMAL) {
            const dx = this.handX - this.lastHandX;
            const dy = this.handY - this.lastHandY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const currentTime = Date.now();
            
            if (this.lastScrubTime > 0) {
                const timeDelta = (currentTime - this.lastScrubTime) / 1000;
                this.scrubSpeed = distance / timeDelta; // 像素/秒
                this.lastSpeedUpdateTime = currentTime;
            }
            
            // 检测鼠标是否经过污垢方块（计算方块在画布上的实际位置）
            const bodyX = canvasWidth / 2;
            const bodyY = canvasHeight / 2 - 80; // 与渲染时保持一致，向上移动80像素
            const handRadius = 20; // 手部判定半径
            
            // 记录本次去除的方块数量，用于计算冷却时间
            let removedBlocksCount = 0;
            
            for (const block of npc.dirtBlocks) {
                if (block.active) {
                    // 检查冷却时间，如果还在冷却中，不能去除
                    if (block.cooldown > 0) {
                        continue;
                    }
                    
                    const blockX = bodyX + block.x;
                    const blockY = bodyY + block.y;
                    // 使用方块的宽度和高度判断碰撞
                    const blockWidth = block.width || block.size || 10;
                    const blockHeight = block.height || block.size || 10;
                    const halfWidth = blockWidth / 2;
                    const halfHeight = blockHeight / 2;
                    
                    // 检测鼠标是否在方块矩形范围内
                    const dx = Math.abs(this.handX - blockX);
                    const dy = Math.abs(this.handY - blockY);
                    
                    // 如果鼠标在方块范围内（考虑手部判定半径），减少一层污垢
                    if (dx < halfWidth + handRadius && dy < halfHeight + handRadius) {
                        if (block.layers > 0) {
                            block.layers--; // 减少一层污垢
                            
                            // 如果层数为0，方块被完全清除
                            if (block.layers === 0) {
                                block.active = false;
                                removedBlocksCount++;
                            }
                            
                            // 找到同一身体部位的其他方块，增加它们的冷却时间
                            // 每去掉一层，下一层增加0.1s的去除冷却
                            const samePartBlocks = npc.dirtBlocks.filter(b => 
                                b.active && b.part === block.part && b !== block
                            );
                            
                            for (const samePartBlock of samePartBlocks) {
                                samePartBlock.cooldown += 0.1; // 增加0.1秒冷却
                            }
                        }
                    }
                }
            }
            
            // 速度检查系统：每0.2秒检查一次
            this.speedCheckTimer += dt;
            if (this.speedCheckTimer >= this.speedCheckInterval) {
                this.speedCheckTimer = 0; // 重置计时器
                
                // 检查速度是否过快
                if (this.scrubSpeed > 5000) {
                    // 速度过快，减少耐受度
                    if (npc.tolerance > 0) {
                        npc.tolerance--;
                    }
                    
                    // 显示"痛！"字样
                    npc.painShown = true;
                    npc.painShownSinceClick = true;
                    
                    // 即刻停止鼠标位置，锁定0.5秒
                    this.isLocked = true;
                    this.lockTimer = 0;
                    this.lockedHandX = this.handX;
                    this.lockedHandY = this.handY;
                    // 停止拖拽状态
                    this.isDragging = false;
                }
            }
            
            // 更新方块的冷却时间
            for (const block of npc.dirtBlocks) {
                if (block.active && block.cooldown > 0) {
                    block.cooldown = Math.max(0, block.cooldown - dt);
                }
            }
            
            this.lastScrubTime = currentTime;
            this.lastHandX = this.handX;
            this.lastHandY = this.handY;
        }
        
        // 盐搓模式：检测鼠标是否经过盐块
        if (this.isDragging && this.currentTool === ToolType.SALT_SCRUB && this.saltScrubActive && !this.saltScrubWaterUsed) {
            const bodyX = canvasWidth / 2;
            const bodyY = canvasHeight / 2 - 80;
            const handRadius = 20;
            
            for (const saltBlock of this.saltBlocks) {
                if (!saltBlock.rubbed) {
                    const blockX = bodyX + saltBlock.x;
                    const blockY = bodyY + saltBlock.y;
                    const halfWidth = saltBlock.width / 2;
                    const halfHeight = saltBlock.height / 2;
                    
                    const dx = Math.abs(this.handX - blockX);
                    const dy = Math.abs(this.handY - blockY);
                    
                    // 如果鼠标在盐块范围内，标记为已擦过
                    if (dx < halfWidth + handRadius && dy < halfHeight + handRadius) {
                        saltBlock.rubbed = true;
                    }
                }
            }
            
            // 检查是否全部涂满
            if (this.saltBlocks && this.saltBlocks.every(block => block.rubbed) && !this.saltScrubFullyRubbed) {
                this.saltScrubFullyRubbed = true;
                npc.needsWaterShown = true; // 显示"需要冲水"文字
                console.log('盐搓：全部矩形已涂满，请点击水桶');
            }
        }
        
        // 如果矩形已清除，开始计时（盐搓模式仍然激活）
        if (this.saltScrubBlocksCleared && this.saltScrubActive) {
            this.saltScrubEndTimer += dt;
        }
        
        // 敲背系统更新（需要dt参数）
        if (this.currentTool === ToolType.BACK_MASSAGE && this.backMassageActive) {
            this.updateBackMassage(dt, npc);
        }
        
        // 更新水粒子
        this.updateWaterParticles(dt, npc, canvasWidth, canvasHeight);
        
        // 如果超过1秒没有移动，速度归零（仅在未锁定时）
        if (!this.isLocked) {
            const currentTime = Date.now();
            if (currentTime - this.lastSpeedUpdateTime > 1000) {
                this.scrubSpeed = 0;
            }
        }
    }
    
    calculateLayersToRemove(speed) {
        // 根据速度判断去除0-3层
        // 速度越慢，去除层数越多
        if (speed < 100) {
            return 3; // 很慢，去除3层
        } else if (speed < 200) {
            return 2; // 慢，去除2层
        } else if (speed < 400) {
            return 1; // 中等，去除1层
        }
        return 0; // 太快，不去除
    }
    
    updateBackMassage(dt, npc) {
        if (!this.backMassageActive) return;
        
        this.backMassageTimer += dt;
        
        // 如果还没有生成目标，先确定总目标数
        if (this.backMassageTotalTargets === 0) {
            this.backMassageTotalTargets = Math.floor(Math.random() * (this.backMassageMaxTargets - this.backMassageMinTargets + 1)) + this.backMassageMinTargets;
        }
        
        // 每0.5秒依次生成一个目标点（在身体和腿上）
        if (this.backMassageTimer >= this.backMassageTargetInterval && 
            this.backMassageTargetCount < this.backMassageTotalTargets) {
            // 敲背目标会在render时根据实际NPC位置生成
            // 这里先占位，实际位置在render中计算
            this.backMassageTargets.push({
                x: 0,
                y: 0,
                clicked: false,
                needsUpdate: true,
                appearProgress: 0, // 出现进度（0-1），用于逐渐出现效果
                appearSpeed: 2.0 // 出现速度
            });
            this.backMassageTargetCount++;
            this.backMassageTimer = 0;
        }
        
        // 检查所有目标是否都被点击
        if (this.backMassageTargetCount >= this.backMassageTotalTargets &&
            this.backMassageTargets.length > 0 &&
            this.backMassageTargets.every(t => t.clicked) &&
            !this.backMassageCompleted) {
            this.backMassageCompleted = true;
            this.backMassageEndTimer = 0; // 开始计时
        }
        
        // 更新每个目标的出现进度（逐渐出现）
        for (const target of this.backMassageTargets) {
            if (!target.clicked && target.appearProgress < 1.0) {
                target.appearProgress = Math.min(1.0, target.appearProgress + dt * target.appearSpeed);
            }
        }
        
        // 如果敲背完成，开始计时
        if (this.backMassageCompleted) {
            this.backMassageEndTimer += dt;
        }
    }
    
    clickBackMassageTarget(x, y) {
        for (const target of this.backMassageTargets) {
            if (!target.clicked && target.appearProgress > 0) {
                const dx = x - target.x;
                const dy = y - target.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // 根据出现进度调整判定半径
                const radius = 15 * target.appearProgress;
                if (distance < radius) {
                    target.clicked = true;
                    return true;
                }
            }
        }
        return false;
    }
    
    startBackMassage() {
        this.backMassageActive = true;
        this.backMassageTargets = [];
        this.backMassageTimer = 0;
        this.backMassageTargetCount = 0;
        this.backMassageTotalTargets = 0;
        this.backMassageCompleted = false;
        this.backMassageEndTimer = 0;
    }
    
    startSaltScrub(npc) {
        this.saltScrubActive = true;
        this.saltBlocks = [];
        this.saltScrubFullyRubbed = false;
        this.saltScrubWaterUsed = false;
        this.saltScrubBlocksCleared = false;
        this.saltScrubEndTimer = 0;
        
        // 生成与污垢相同的单层矩形（透明颜色）
        // 使用与污垢相同的布局
        const parts = npc.bodyParts;
        
        // 背部（身体躯干）：与污垢系统相同的数量（最多100个）
        const torso = parts.torso;
        const torsoRows = 10;
        const torsoCols = 10;
        const torsoCellWidth = torso.width / torsoCols;
        const torsoCellHeight = torso.height / torsoRows;
        const torsoStartX = torso.x;
        const torsoStartY = torso.y;
        
        for (let row = 0; row < torsoRows; row++) {
            for (let col = 0; col < torsoCols; col++) {
                const x = torsoStartX + col * torsoCellWidth;
                const y = torsoStartY + row * torsoCellHeight;
                this.saltBlocks.push({
                    part: 'torso',
                    x: x + torsoCellWidth / 2,
                    y: y + torsoCellHeight / 2,
                    width: torsoCellWidth,
                    height: torsoCellHeight,
                    rubbed: false // 是否已擦过
                });
            }
        }
        
        // 手部（左右臂）：与污垢系统相同的数量（每个手臂25个，共50个）
        const armParts = [
            { name: 'leftArm', part: parts.leftArm },
            { name: 'rightArm', part: parts.rightArm }
        ];
        
        armParts.forEach(arm => {
            const armRows = 5;
            const armCols = 5;
            const armCellWidth = arm.part.width / armCols;
            const armCellHeight = arm.part.height / armRows;
            const armStartX = arm.part.x;
            const armStartY = arm.part.y;
            
            for (let row = 0; row < armRows; row++) {
                for (let col = 0; col < armCols; col++) {
                    const x = armStartX + col * armCellWidth;
                    const y = armStartY + row * armCellHeight;
                    this.saltBlocks.push({
                        part: arm.name,
                        x: x + armCellWidth / 2,
                        y: y + armCellHeight / 2,
                        width: armCellWidth,
                        height: armCellHeight,
                        rubbed: false
                    });
                }
            }
        });
        
        // 腿部（左右腿）：与污垢系统相同的数量（每个腿部25个，共50个）
        const legParts = [
            { name: 'leftLeg', part: parts.leftLeg },
            { name: 'rightLeg', part: parts.rightLeg }
        ];
        
        legParts.forEach(leg => {
            const legRows = 5;
            const legCols = 5;
            const legCellWidth = leg.part.width / legCols;
            const legCellHeight = leg.part.height / legRows;
            const legStartX = leg.part.x;
            const legStartY = leg.part.y;
            
            for (let row = 0; row < legRows; row++) {
                for (let col = 0; col < legCols; col++) {
                    const x = legStartX + col * legCellWidth;
                    const y = legStartY + row * legCellHeight;
                    this.saltBlocks.push({
                        part: leg.name,
                        x: x + legCellWidth / 2,
                        y: y + legCellHeight / 2,
                        width: legCellWidth,
                        height: legCellHeight,
                        rubbed: false
                    });
                }
            }
        });
    }
    
    autoWater(npc, canvasWidth, canvasHeight) {
        // 自动撒水动画（增强视觉效果）
        const bucketX = 100;
        const bucketY = canvasHeight - 100;
        const npcX = canvasWidth / 2;
        const npcY = canvasHeight / 2 - 80;
        
        // 增加粒子数量，增强视觉效果
        for (let i = 0; i < 80; i++) {
            const angle = Math.atan2(npcY - bucketY, npcX - bucketX);
            const spread = (Math.random() - 0.5) * 0.5; // 扩散角度
            const speed = 8 + Math.random() * 4; // 速度变化
            
            this.waterParticles.push({
                x: bucketX,
                y: bucketY,
                vx: Math.cos(angle + spread) * speed + (Math.random() - 0.5) * 3,
                vy: Math.sin(angle + spread) * speed + (Math.random() - 0.5) * 3,
                life: 1.0,
                size: 3 + Math.random() * 4, // 随机大小
                reachedNPC: false
            });
        }
    }
    
    useWater(npc, canvasWidth, canvasHeight) {
        // 如果在盐搓模式下且已全部涂满，触发撒水动画
        if (this.currentTool === ToolType.SALT_SCRUB && 
            this.saltScrubActive && 
            this.saltScrubFullyRubbed && 
            !this.saltScrubWaterUsed) {
            this.saltScrubWaterUsed = true;
            
            // 创建增强的水粒子动画
            const bucketX = 100;
            const bucketY = canvasHeight - 100;
            const npcX = canvasWidth / 2;
            const npcY = canvasHeight / 2 - 80;
            
            // 增加粒子数量，增强视觉效果
            for (let i = 0; i < 80; i++) {
                const angle = Math.atan2(npcY - bucketY, npcX - bucketX);
                const spread = (Math.random() - 0.5) * 0.5; // 扩散角度
                const speed = 8 + Math.random() * 4; // 速度变化
                
                this.waterParticles.push({
                    x: bucketX,
                    y: bucketY,
                    vx: Math.cos(angle + spread) * speed + (Math.random() - 0.5) * 3,
                    vy: Math.sin(angle + spread) * speed + (Math.random() - 0.5) * 3,
                    life: 1.0,
                    size: 3 + Math.random() * 4, // 随机大小
                    reachedNPC: false
                });
            }
            
            // 清空所有盐块（矩形消失）
            this.saltBlocks = [];
            this.saltScrubBlocksCleared = true;
            this.saltScrubEndTimer = 0; // 重置计时器
            npc.needsWaterShown = false; // 隐藏"需要冲水"文字
            
            console.log('盐搓：水桶撒水，矩形清除');
            return;
        }
        
        // 普通水桶使用（但无法清除污垢）
        // npc.cleanedLayers = npc.dirtLayers; // 水没办法清除污垢
        
        // 创建增强的水粒子动画
        const bucketX = 100;
        const bucketY = canvasHeight - 100;
        const npcX = canvasWidth / 2;
        const npcY = canvasHeight / 2 - 80;
        
        // 增加粒子数量，增强视觉效果
        for (let i = 0; i < 80; i++) {
            const angle = Math.atan2(npcY - bucketY, npcX - bucketX);
            const spread = (Math.random() - 0.5) * 0.5; // 扩散角度
            const speed = 8 + Math.random() * 4; // 速度变化
            
            this.waterParticles.push({
                x: bucketX,
                y: bucketY,
                vx: Math.cos(angle + spread) * speed + (Math.random() - 0.5) * 3,
                vy: Math.sin(angle + spread) * speed + (Math.random() - 0.5) * 3,
                life: 1.0,
                size: 3 + Math.random() * 4, // 随机大小
                reachedNPC: false
            });
        }
    }
    
    updateWaterParticles(dt, npc, canvasWidth, canvasHeight) {
        const npcX = canvasWidth / 2;
        const npcY = canvasHeight / 2 - 80;
        const npcRadius = 50; // NPC判定半径
        
        for (let i = this.waterParticles.length - 1; i >= 0; i--) {
            const particle = this.waterParticles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= dt * 1.5; // 稍微减慢消失速度
            
            // 检查水粒子是否到达NPC位置
            if (!particle.reachedNPC) {
                const dx = particle.x - npcX;
                const dy = particle.y - npcY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < npcRadius) {
                    particle.reachedNPC = true;
                    // 触发"爽！"文字显示
                    if (npc && !npc.comfortShown) {
                        npc.comfortShown = true;
                        npc.comfortTimer = 0;
                    }
                }
            }
            
            if (particle.life <= 0) {
                this.waterParticles.splice(i, 1);
            }
        }
        
        // 更新"爽！"文字计时器
        if (npc && npc.comfortShown) {
            npc.comfortTimer += dt;
            if (npc.comfortTimer >= npc.comfortDuration) {
                npc.comfortShown = false;
            }
        }
    }
    
    isComplete(npc, gameManager) {
        if (this.currentTool === ToolType.BACK_MASSAGE && this.backMassageActive) {
            // 敲背模式：所有目标都被点击，且等待1秒后
            return this.backMassageCompleted &&
                   this.backMassageEndTimer >= this.backMassageEndDelay;
        }
        if (this.currentTool === ToolType.SALT_SCRUB && this.saltScrubActive) {
            // 盐搓模式：需要全部涂满 + 使用水桶 + 矩形清除 + 0.5秒后
            if (this.saltScrubFullyRubbed && 
                this.saltScrubWaterUsed && 
                this.saltScrubBlocksCleared &&
                this.saltScrubEndTimer >= this.saltScrubEndDelay) {
                return true;
            }
            return false;
        }
        // 正常模式：如果已经完成但需要盐搓，返回false（不触发完成）
        if (this.currentTool === ToolType.NORMAL && gameManager && gameManager.normalModeCompleted) {
            return false; // 正常模式已完成但需要盐搓，不触发完成
        }
        return npc.isClean();
    }
    
    render(ctx, npc, canvasWidth, canvasHeight) {
        // 计算画布中心位置
        const centerX = canvasWidth / 2;
        const centerY = canvasHeight / 2;
        
        // NPC中心位置（向上移动，保证人物在画面中）
        const bodyX = centerX;
        const bodyY = centerY - 80; // 向上移动80像素
        
        // 隐藏NPC身体形象（不绘制）
        // const parts = npc.bodyParts;
        // ctx.fillStyle = npc.color;
        
        // 绘制顺序：先绘制身体和四肢，再绘制头部（确保头部在最上层）
        // 1. 左臂 - 已隐藏
        // ctx.fillRect(bodyX + parts.leftArm.x, bodyY + parts.leftArm.y, parts.leftArm.width, parts.leftArm.height);
        
        // 2. 右臂 - 已隐藏
        // ctx.fillRect(bodyX + parts.rightArm.x, bodyY + parts.rightArm.y, parts.rightArm.width, parts.rightArm.height);
        
        // 3. 身体（躯干）- 已隐藏
        // ctx.fillRect(bodyX + parts.torso.x, bodyY + parts.torso.y, parts.torso.width, parts.torso.height);
        
        // 4. 左腿 - 已隐藏
        // ctx.fillRect(bodyX + parts.leftLeg.x, bodyY + parts.leftLeg.y, parts.leftLeg.width, parts.leftLeg.height);
        
        // 5. 右腿 - 已隐藏
        // ctx.fillRect(bodyX + parts.rightLeg.x, bodyY + parts.rightLeg.y, parts.rightLeg.width, parts.rightLeg.height);
        
        // 6. 头部 - 已隐藏
        // ctx.beginPath();
        // ctx.arc(bodyX + parts.head.x + parts.head.width / 2, bodyY + parts.head.y + parts.head.height / 2, parts.head.width / 2, 0, Math.PI * 2);
        // ctx.fill();
        
        // 仍然需要parts变量用于其他绘制（污垢、文字等）
        const parts = npc.bodyParts;
        
        // 绘制污垢方块（褐色方块，透明度根据层数变化，形状自适应身体部位）
        if (this.currentTool !== ToolType.SALT_SCRUB || !this.saltScrubActive) {
            for (const block of npc.dirtBlocks) {
                if (block.active && block.layers > 0) {
                    const blockX = bodyX + block.x;
                    const blockY = bodyY + block.y;
                    // 使用方块的宽度和高度，自适应身体部位的形状
                    const blockWidth = block.width || block.size || 10;
                    const blockHeight = block.height || block.size || 10;
                    const halfWidth = blockWidth / 2;
                    const halfHeight = blockHeight / 2;
                    
                    // 根据剩余层数调整透明度（层数越多越不透明，加深透明度）
                    const maxLayers = block.maxLayers || 5;
                    const alpha = 0.4 + (block.layers / maxLayers) * 0.5; // 0.4-0.9的透明度范围（加深透明度）
                    ctx.fillStyle = `rgba(101, 67, 33, ${alpha})`;
                    ctx.fillRect(blockX - halfWidth, blockY - halfHeight, blockWidth, blockHeight);
                }
            }
        }
        
        // 绘制盐搓方块（透明或奶白色）
        if (this.currentTool === ToolType.SALT_SCRUB && this.saltScrubActive) {
            for (const saltBlock of this.saltBlocks) {
                const blockX = bodyX + saltBlock.x;
                const blockY = bodyY + saltBlock.y;
                const halfWidth = saltBlock.width / 2;
                const halfHeight = saltBlock.height / 2;
                
                if (saltBlock.rubbed) {
                    // 已擦过：透明的奶白色
                    ctx.fillStyle = 'rgba(255, 248, 220, 0.5)'; // 奶白色，50%透明度
                } else {
                    // 未擦过：完全透明（不绘制）
                    continue;
                }
                
                ctx.fillRect(blockX - halfWidth, blockY - halfHeight, saltBlock.width, saltBlock.height);
            }
        }
        
        // 绘制NPC头上的需求文字
        const headX = bodyX + parts.head.x + parts.head.width / 2;
        const headY = bodyY + parts.head.y - 20;
        
        // 盐搓需求文字
        if (npc.needsSaltScrub && npc.saltScrubRequestShown && 
            (this.currentTool !== ToolType.SALT_SCRUB || !this.saltScrubActive)) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(headX - 60, headY - 25, 120, 30);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 18px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('要求盐搓', headX, headY - 5);
            ctx.textAlign = 'left';
        }
        
        // 敲背需求文字（显示1秒后消失，计时器在update中更新）
        if (npc.needsBackMassage && npc.backMassageRequestShown && npc.backMassageRequestTimer < 1.0) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(headX - 60, headY - 25, 120, 30);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 18px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('要求敲背', headX, headY + 5);
            ctx.textAlign = 'left';
        }
        
        // "需要冲水"文字（盐搓模式下，全部涂满后显示，点击水桶后消失）
        if (this.currentTool === ToolType.SALT_SCRUB && 
            this.saltScrubActive &&
            this.saltScrubFullyRubbed && 
            !this.saltScrubWaterUsed &&
            npc.needsWaterShown) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(headX - 70, headY - 25, 140, 30);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 18px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('需要冲水', headX, headY - 5);
            ctx.textAlign = 'left';
        }
        
        // "痛！"文字（正常模式下，速度过快时显示，点击鼠标后消失）
        if (this.currentTool === ToolType.NORMAL && npc.painShown && npc.painShownSinceClick) {
            ctx.fillStyle = 'rgba(255, 0, 0, 0.9)';
            ctx.fillRect(headX - 40, headY - 25, 80, 30);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('痛！', headX, headY - 5);
            ctx.textAlign = 'left';
        }
        
        // "爽！"文字（水泼到NPC时显示，持续0.8秒）
        if (npc.comfortShown && npc.comfortTimer < npc.comfortDuration) {
            ctx.fillStyle = 'rgba(0, 255, 0, 0.9)';
            ctx.fillRect(headX - 40, headY - 25, 80, 30);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('爽！', headX, headY - 5);
            ctx.textAlign = 'left';
        }
        
        // 绘制敲背目标（在NPC身体和腿上）
        if (this.currentTool === ToolType.BACK_MASSAGE && this.backMassageActive) {
            const parts = npc.bodyParts;
            const bodyPartsForMassage = [
                { part: parts.torso, name: 'torso' },
                { part: parts.leftLeg, name: 'leftLeg' },
                { part: parts.rightLeg, name: 'rightLeg' }
            ];
            
            for (const target of this.backMassageTargets) {
                if (!target.clicked) {
                    // 如果目标需要更新位置，在身体或腿上随机生成
                    if (target.needsUpdate) {
                        const randomPart = bodyPartsForMassage[Math.floor(Math.random() * bodyPartsForMassage.length)];
                        target.x = bodyX + randomPart.part.x + Math.random() * randomPart.part.width;
                        target.y = bodyY + randomPart.part.y + Math.random() * randomPart.part.height;
                        target.needsUpdate = false;
                    }
                    
                    // 根据出现进度绘制闪烁的蓝色空心圈
                    if (target.appearProgress > 0) {
                        // 闪烁效果：透明度在0.3和1.0之间变化
                        const blinkSpeed = 3;
                        const blinkAlpha = 0.3 + 0.7 * (Math.sin(Date.now() * 0.01 * blinkSpeed) + 1) / 2;
                        const finalAlpha = blinkAlpha * target.appearProgress; // 结合出现进度
                        
                        ctx.strokeStyle = `rgba(0, 100, 255, ${finalAlpha})`; // 蓝色
                        ctx.lineWidth = 3;
                        ctx.beginPath();
                        const radius = 15 * target.appearProgress; // 半径也随进度变化
                        ctx.arc(target.x, target.y, radius, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                }
            }
        }
        
        // 绘制增强的水粒子（更大、更亮、更多样化）
        for (const particle of this.waterParticles) {
            const size = particle.size || 5;
            // 增强颜色：更亮的蓝色，带渐变效果
            const alpha = particle.life * 0.9; // 更不透明
            ctx.fillStyle = `rgba(100, 200, 255, ${alpha})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(135, 206, 250, 0.8)';
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            
            // 添加外层光晕效果
            ctx.fillStyle = `rgba(200, 230, 255, ${alpha * 0.5})`;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, size * 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 绘制手部（根据工具类型变化样子）
        this.renderHand(ctx);
    }
    
    renderHand(ctx) {
        const handSize = 80; // 手部图片显示大小（放大2倍）
        
        // 根据工具类型使用对应的手部图片
        const handImage = this.handImages[this.currentTool];
        
        if (handImage && handImage.complete && handImage.naturalWidth > 0) {
            // 图片已加载，绘制图片
            ctx.save();
            ctx.translate(this.handX, this.handY);
            // 以手部位置为中心绘制图片
            ctx.drawImage(handImage, -handSize / 2, -handSize / 2, handSize, handSize);
            ctx.restore();
        } else {
            // 图片未加载，使用默认绘制（后备方案）
            const defaultSize = 20;
            ctx.fillStyle = '#ffdbac';
            ctx.beginPath();
            ctx.arc(this.handX, this.handY, defaultSize, 0, Math.PI * 2);
            ctx.fill();
            
            // 手部轮廓
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.handX, this.handY, defaultSize, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}

// 游戏管理器
class GameManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        // 使用canvas的实际尺寸（1280x720）
        this.width = 1280;
        this.height = 720;
        // 设置canvas的实际像素尺寸
        canvas.width = this.width;
        canvas.height = this.height;
        
        this.money = 0; // 金钱从0开始
        this.completionTimer = null;
        this.gameCompleted = false; // 游戏是否已完成（防止多次触发）
        this.normalModeCompleted = false; // 正常模式是否已完成
        this.saltScrubCompleted = false; // 盐搓模式是否已完成
        this.totalReward = 0; // 总奖励金额
        
        this.scrubbingSystem = new ScrubbingSystem();
        this.currentNPC = null;
        
        // 加载背景图片
        this.backgroundImage = new Image();
        this.backgroundImage.onload = () => {
            console.log('背景图片加载成功');
        };
        this.backgroundImage.onerror = () => {
            console.log('背景图片加载失败，使用默认背景');
        };
        this.backgroundImage.src = 'test/img/img_beijing.png';
        
        // 加载并播放背景音乐
        this.backgroundMusic = new Audio('test/sound/zhu.mp3');
        this.backgroundMusic.loop = true; // 循环播放
        this.backgroundMusic.volume = 0.5; // 音量50%
        this.backgroundMusic.oncanplay = () => {
            // 尝试播放音乐（可能需要用户交互后才能播放）
            this.backgroundMusic.play().catch(err => {
                console.log('音乐播放失败（可能需要用户交互）:', err);
                // 如果自动播放失败，在用户第一次点击时播放
                const playMusicOnInteraction = () => {
                    this.backgroundMusic.play().catch(() => {});
                    document.removeEventListener('click', playMusicOnInteraction);
                    document.removeEventListener('touchstart', playMusicOnInteraction);
                };
                document.addEventListener('click', playMusicOnInteraction, { once: true });
                document.addEventListener('touchstart', playMusicOnInteraction, { once: true });
            });
        };
        this.backgroundMusic.onerror = () => {
            console.log('背景音乐加载失败');
        };
        
        this.setupUI();
        this.setupEventListeners();
        
        // 开始新游戏
        this.startNewGame();
        
        // 确保耐受度指示器立即显示
        setTimeout(() => {
            this.updateToleranceIndicator();
        }, 100);
    }
    
    setupUI() {
        // 创建工具按钮（从上到下：敲背、盐搓、正常）
        const toolbar = document.getElementById('toolbar');
        const tools = [
            { type: ToolType.BACK_MASSAGE, label: '敲背' },
            { type: ToolType.SALT_SCRUB, label: '盐搓' },
            { type: ToolType.NORMAL, label: '正常' }
        ];
        
        // 工具锁定状态
        this.toolUnlocked = {
            [ToolType.NORMAL]: true,      // 正常模式默认解锁
            [ToolType.SALT_SCRUB]: false, // 盐搓默认锁定
            [ToolType.BACK_MASSAGE]: false // 敲背默认锁定
        };
        
        tools.forEach((tool, index) => {
            const btn = document.createElement('div');
            btn.className = 'tool-button';
            btn.id = `tool-${tool.type}`;
            btn.style.left = '20px';
            btn.style.top = `${150 + index * 80}px`;
            
            const icon = document.createElement('div');
            icon.className = 'tool-icon';
            icon.textContent = index === 0 ? '👋' : index === 1 ? '🧂' : '🧽';
            
            const label = document.createElement('div');
            label.className = 'tool-label';
            label.textContent = tool.label;
            
            btn.appendChild(icon);
            btn.appendChild(label);
            
            // 根据锁定状态设置按钮样式和点击事件
            if (!this.toolUnlocked[tool.type]) {
                btn.classList.add('locked');
                btn.style.opacity = '0.5';
                btn.style.cursor = 'not-allowed';
            } else {
                btn.onclick = () => this.selectTool(tool.type);
            }
            
            toolbar.appendChild(btn);
        });
        
        // 默认选择正常模式
        this.selectTool(ToolType.NORMAL);
        
        // 初始化鼠标光标
        this.updateCursor(ToolType.NORMAL);
        
        // 设置水桶按钮
        document.getElementById('water-button').onclick = () => this.useWater();
        
        // 显示所有UI
        this.showUI();
    }
    
    showUI() {
        const toolbar = document.getElementById('toolbar');
        if (toolbar) {
            toolbar.style.display = 'block';
        }
        const waterButton = document.getElementById('water-button');
        if (waterButton) {
            waterButton.style.display = 'flex'; // 显示水桶按钮
            // 确保水桶按钮在指定位置 (40, 540)
            waterButton.style.top = '540px';
            waterButton.style.left = '40px';
            waterButton.style.bottom = 'auto';
            waterButton.style.right = 'auto';
        }
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    }
    
    handleMouseDown(e) {
        if (e.target.closest('.tool-button') || e.target.closest('#water-button') || 
            e.target.closest('#uiOverlay')) {
            return;
        }
        
        if (e.target !== this.canvas) {
            return;
        }
        
        const rect = this.canvas.getBoundingClientRect();
        // 计算缩放比例，确保坐标正确映射
        const scaleX = this.width / rect.width;
        const scaleY = this.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        
        // 敲背点击
        if (this.scrubbingSystem.currentTool === ToolType.BACK_MASSAGE && 
            this.scrubbingSystem.backMassageActive) {
            this.scrubbingSystem.clickBackMassageTarget(x, y);
            return;
        }
        
        // 开始搓澡（正常功能或盐搓功能）
        if ((this.scrubbingSystem.currentTool === ToolType.NORMAL || 
             this.scrubbingSystem.currentTool === ToolType.SALT_SCRUB) && 
            this.currentNPC) {
            // 如果显示"痛！"，点击后消失
            if (this.currentNPC.painShownSinceClick) {
                this.currentNPC.painShown = false;
                this.currentNPC.painShownSinceClick = false;
            }
            
            this.scrubbingSystem.isDragging = true;
            this.scrubbingSystem.lastHandX = x;
            this.scrubbingSystem.lastHandY = y;
            this.scrubbingSystem.lastScrubTime = Date.now();
        }
    }
    
    handleMouseMove(e) {
        // 如果被锁定，不更新鼠标位置
        if (this.scrubbingSystem.isLocked) {
            return;
        }
        
        const rect = this.canvas.getBoundingClientRect();
        // 计算缩放比例，确保坐标正确映射
        const scaleX = this.width / rect.width;
        const scaleY = this.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        
        this.scrubbingSystem.handX = x;
        this.scrubbingSystem.handY = y;
        
        if (this.scrubbingSystem.isDragging) {
            this.scrubbingSystem.update(1/60, this.currentNPC, x, y, this.width, this.height);
        } else {
            // 即使不在拖拽状态，也要更新盐搓模式的碰撞检测（用于实时反馈）
            if (this.scrubbingSystem.currentTool === ToolType.SALT_SCRUB && 
                this.scrubbingSystem.saltScrubActive) {
                this.scrubbingSystem.update(1/60, this.currentNPC, x, y, this.width, this.height);
            }
        }
    }
    
    handleMouseUp(e) {
        this.scrubbingSystem.isDragging = false;
    }
    
    selectTool(toolType) {
        // 检查工具是否解锁
        if (!this.toolUnlocked[toolType]) {
            return;
        }
        
        this.scrubbingSystem.currentTool = toolType;
        
        // 根据工具类型更新鼠标光标
        this.updateCursor(toolType);
        
        // 更新按钮状态
        document.querySelectorAll('.tool-button').forEach(btn => {
            btn.classList.remove('active');
        });
        const toolBtn = document.getElementById(`tool-${toolType}`);
        if (toolBtn) {
            toolBtn.classList.add('active');
        }
        
        // 敲背需要手动激活
        if (toolType === ToolType.BACK_MASSAGE) {
            this.scrubbingSystem.startBackMassage();
        }
        
        // 盐搓需要手动激活
        if (toolType === ToolType.SALT_SCRUB) {
            this.scrubbingSystem.startSaltScrub(this.currentNPC);
            // 点击盐搓后，隐藏"要求盐搓"文字
            if (this.currentNPC && this.currentNPC.needsSaltScrub) {
                this.currentNPC.saltScrubRequestShown = false;
            }
        }
    }
    
    updateCursor(toolType) {
        // 隐藏鼠标光标
        this.canvas.style.cursor = 'none';
    }
    
    unlockTool(toolType) {
        this.toolUnlocked[toolType] = true;
        const toolBtn = document.getElementById(`tool-${toolType}`);
        if (toolBtn) {
            toolBtn.classList.remove('locked');
            toolBtn.style.opacity = '1';
            toolBtn.style.cursor = 'pointer';
            toolBtn.onclick = () => this.selectTool(toolType);
        }
    }
    
    useWater() {
        if (this.currentNPC) {
            this.scrubbingSystem.useWater(this.currentNPC, this.width, this.height);
        }
    }
    
    startNewGame() {
        // 如果游戏已完成且游戏结束界面显示，需要先隐藏界面
        // 初次游玩时直接开始游戏
        if (this.gameCompleted) {
            const gameOverScreen = document.getElementById('gameOverScreen');
            // 如果游戏已完成但结束界面未显示，说明可能是误调用，直接返回
            if (gameOverScreen && !gameOverScreen.classList.contains('show')) {
                return;
            }
        }
        
        // 隐藏游戏结束界面
        this.hideGameOver();
        
        // 重置游戏状态
        this.gameCompleted = false;
        this.normalModeCompleted = false;
        this.saltScrubCompleted = false;
        this.totalReward = 0;
        
        this.currentNPC = new NPC();
        this.scrubbingSystem.currentTool = ToolType.NORMAL;
        this.scrubbingSystem.isDragging = false;
        this.scrubbingSystem.handX = this.width / 2;
        this.scrubbingSystem.handY = this.height / 2;
        
        // 重置速度检查系统
        this.scrubbingSystem.speedCheckTimer = 0;
        this.scrubbingSystem.isLocked = false;
        this.scrubbingSystem.lockTimer = 0;
        this.scrubbingSystem.scrubSpeed = 0;
        
        // 重置盐搓系统
        this.scrubbingSystem.saltScrubActive = false;
        this.scrubbingSystem.saltBlocks = [];
        this.scrubbingSystem.saltScrubFullyRubbed = false;
        this.scrubbingSystem.saltScrubWaterUsed = false;
        this.scrubbingSystem.saltScrubBlocksCleared = false;
        this.scrubbingSystem.saltScrubEndTimer = 0;
        
        // 重置敲背系统
        this.scrubbingSystem.backMassageActive = false;
        this.scrubbingSystem.backMassageTargets = [];
        this.scrubbingSystem.backMassageTimer = 0;
        this.scrubbingSystem.backMassageTargetCount = 0;
        this.scrubbingSystem.backMassageTotalTargets = 0;
        this.scrubbingSystem.backMassageCompleted = false;
        this.scrubbingSystem.backMassageEndTimer = 0;
        
        // 重置NPC状态
        if (this.currentNPC) {
            this.currentNPC.needsWaterShown = false;
            this.currentNPC.painShown = false;
            this.currentNPC.painShownSinceClick = false;
            this.currentNPC.comfortShown = false;
            this.currentNPC.comfortTimer = 0;
        }
        
        // 重置工具锁定状态
        this.toolUnlocked = {
            [ToolType.NORMAL]: true,
            [ToolType.SALT_SCRUB]: false,
            [ToolType.BACK_MASSAGE]: false
        };
        
        // 更新工具按钮状态
        document.querySelectorAll('.tool-button').forEach((btn, index) => {
            const toolTypes = [ToolType.BACK_MASSAGE, ToolType.SALT_SCRUB, ToolType.NORMAL];
            const toolType = toolTypes[index];
            if (!this.toolUnlocked[toolType]) {
                btn.classList.add('locked');
                btn.style.opacity = '0.5';
                btn.style.cursor = 'not-allowed';
                btn.onclick = null;
            } else {
                btn.classList.remove('locked');
                btn.style.opacity = '1';
                btn.style.cursor = 'pointer';
                btn.onclick = () => this.selectTool(toolType);
            }
        });
        
        // 默认选择正常模式
        this.selectTool(ToolType.NORMAL);
        
        // 初始化鼠标光标
        this.updateCursor(ToolType.NORMAL);
        
        // 重置完成计时器
        this.completionTimer = null;
        
        this.updateToleranceIndicator();
    }
    
    completeGame() {
        if (!this.currentNPC || this.gameCompleted) return; // 防止多次触发
        
        // 检查是否失败（耐受度归零）
        if (this.currentNPC.tolerance <= 0) {
            this.gameCompleted = true; // 标记游戏已完成
            console.log('游戏失败：NPC耐受度归零');
            this.showGameOver('游戏失败', this.money);
            return;
        }
        
        // 如果是盐搓模式完成（已涂满、已使用水桶、矩形已清除、0.5秒后）
        if (this.scrubbingSystem.currentTool === ToolType.SALT_SCRUB && 
            this.scrubbingSystem.saltScrubActive &&
            this.scrubbingSystem.saltScrubFullyRubbed &&
            this.scrubbingSystem.saltScrubWaterUsed &&
            this.scrubbingSystem.saltScrubBlocksCleared &&
            this.scrubbingSystem.saltScrubEndTimer >= this.scrubbingSystem.saltScrubEndDelay) {
            
            // 关闭盐搓模式
            this.scrubbingSystem.saltScrubActive = false;
            
            // 标记盐搓已完成
            this.saltScrubCompleted = true;
            
            // 触发敲背需求
            this.currentNPC.needsBackMassage = true;
            this.currentNPC.backMassageRequestShown = true;
            this.currentNPC.backMassageRequestTimer = 0;
            console.log('盐搓完成，NPC需要敲背');
            
            // 解锁敲背功能
            this.unlockTool(ToolType.BACK_MASSAGE);
            
            // 不结束游戏，继续等待玩家进行敲背
            return;
        }
        
        // 如果是敲背模式完成（所有圈都消失后1秒）
        if (this.scrubbingSystem.currentTool === ToolType.BACK_MASSAGE && 
            this.scrubbingSystem.backMassageActive &&
            this.scrubbingSystem.isComplete(this.currentNPC, this)) {
            
            // 关闭敲背模式
            this.scrubbingSystem.backMassageActive = false;
            
            // 标记游戏已完成
            this.gameCompleted = true;
            
            // 一次性结算所有金钱：正常模式200 + 盐搓模式500 + 敲背模式1000 = 1700
            this.totalReward = 200 + 500 + 1000;
            this.money += this.totalReward;
            console.log(`全部流程完成！获得 ¥${this.totalReward}，当前金钱: ¥${this.money}`);
            
            // 显示游戏结束界面
            this.showGameOver('搓澡完成', this.money);
            return;
        }
        
        // 正常模式完成，100%概率触发盐搓需求
        if (!this.normalModeCompleted) {
            this.normalModeCompleted = true;
            this.currentNPC.needsSaltScrub = true;
            this.currentNPC.saltScrubRequestShown = true;
            console.log('正常模式完成，NPC需要盐搓');
            // 解锁盐搓功能
            this.unlockTool(ToolType.SALT_SCRUB);
            // 不结束游戏，继续等待玩家进行盐搓
            return;
        }
    }
    
    showGameOver(title, finalMoney) {
        const gameOverScreen = document.getElementById('gameOverScreen');
        const gameOverTitle = document.getElementById('gameOverTitle');
        const finalMoneySpan = document.getElementById('finalMoney');
        
        if (gameOverScreen && gameOverTitle && finalMoneySpan) {
            gameOverTitle.textContent = title;
            finalMoneySpan.textContent = finalMoney;
            gameOverScreen.classList.add('show');
        }
    }
    
    hideGameOver() {
        const gameOverScreen = document.getElementById('gameOverScreen');
        if (gameOverScreen) {
            gameOverScreen.classList.remove('show');
        }
    }
    
    updateToleranceIndicator() {
        // 耐受度现在在canvas内绘制，不再更新DOM元素
        // 保留此函数以防其他地方调用
    }
    
    renderInGameUI() {
        // 绘制金钱（左上角）
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(20, 20, 150, 50);
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 18px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('金钱', 30, 40);
        this.ctx.font = 'bold 24px Arial';
        this.ctx.fillText(`¥${this.money}`, 30, 65);
        
        // 绘制耐受度（右上角）- 使用红心
        if (this.currentNPC) {
            const tolerance = this.currentNPC.tolerance;
            const heartSize = 20;
            const heartSpacing = 30;
            const startX = this.width - 200;
            const startY = 30;
            
            // 背景
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(startX - 10, 20, 180, 50);
            
            // 标签
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 18px Arial';
            this.ctx.textAlign = 'left';
            this.ctx.fillText('耐受度', startX, 40);
            
            // 绘制红心
            for (let i = 0; i < 3; i++) {
                const heartX = startX + i * heartSpacing;
                const heartY = startY + 25;
                
                if (i < tolerance) {
                    // 完整的红心
                    this.drawHeart(this.ctx, heartX, heartY, heartSize, '#ff0000');
                } else {
                    // 失去的红心（灰色）
                    this.drawHeart(this.ctx, heartX, heartY, heartSize, '#8B0000');
                }
            }
        }
    }
    
    drawHeart(ctx, x, y, size, color) {
        // 绘制心形
        ctx.save();
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        
        const scale = size / 20;
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        
        ctx.beginPath();
        // 心形路径（使用两个圆弧和两个贝塞尔曲线）
        ctx.moveTo(0, 5);
        // 左侧圆弧
        ctx.arc(-5, 0, 5, Math.PI, 0, false);
        // 右侧圆弧
        ctx.arc(5, 0, 5, Math.PI, 0, false);
        // 底部尖角
        ctx.lineTo(0, 10);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
    
    update(dt) {
        // 更新搓澡系统
        const mouseX = this.scrubbingSystem.handX;
        const mouseY = this.scrubbingSystem.handY;
        this.scrubbingSystem.update(dt, this.currentNPC, mouseX, mouseY, this.width, this.height);
        
        // 更新敲背需求文字计时器
        if (this.currentNPC && this.currentNPC.needsBackMassage && this.currentNPC.backMassageRequestShown) {
            this.currentNPC.backMassageRequestTimer += dt;
            if (this.currentNPC.backMassageRequestTimer >= 1.0) {
                this.currentNPC.backMassageRequestShown = false;
            }
        }
        
        // 更新水桶闪烁提示（盐搓模式下，全部涂满后闪烁）
        const waterButton = document.getElementById('water-button');
        if (waterButton && this.scrubbingSystem.saltScrubFullyRubbed && 
            !this.scrubbingSystem.saltScrubWaterUsed &&
            this.scrubbingSystem.currentTool === ToolType.SALT_SCRUB &&
            this.scrubbingSystem.saltScrubActive) {
            // 闪烁效果：透明度在0.5和1之间变化
            const blinkSpeed = 2; // 闪烁速度
            const opacity = 0.5 + 0.5 * (Math.sin(Date.now() * 0.01 * blinkSpeed) + 1) / 2;
            waterButton.style.opacity = opacity.toString();
        } else if (waterButton) {
            waterButton.style.opacity = '1';
        }
        
        // 更新耐受度指示器
        this.updateToleranceIndicator();
        
        // 检查游戏是否完成（只有在游戏未完成时才检查）
        // 如果正常模式已完成但需要盐搓，不检查完成条件
        if (!this.gameCompleted && !this.normalModeCompleted && 
            this.scrubbingSystem.isComplete(this.currentNPC, this) && !this.completionTimer) {
            this.completionTimer = setTimeout(() => {
                this.completeGame();
                this.completionTimer = null;
            }, 1000);
        }
        
        // 如果正常模式已完成但需要盐搓，检查盐搓模式是否完成
        if (!this.gameCompleted && this.normalModeCompleted && !this.saltScrubCompleted &&
            this.currentNPC.needsSaltScrub &&
            this.scrubbingSystem.currentTool === ToolType.SALT_SCRUB &&
            this.scrubbingSystem.saltScrubActive) {
            // 检查盐搓是否完成（已涂满、已使用水桶、矩形已清除、0.5秒后）
            if (this.scrubbingSystem.isComplete(this.currentNPC, this) && !this.completionTimer) {
                this.completionTimer = setTimeout(() => {
                    this.completeGame();
                    this.completionTimer = null;
                }, 100);
            }
        }
        
        // 如果盐搓已完成但需要敲背，检查敲背模式是否完成
        if (!this.gameCompleted && this.saltScrubCompleted &&
            this.currentNPC.needsBackMassage &&
            this.scrubbingSystem.currentTool === ToolType.BACK_MASSAGE &&
            this.scrubbingSystem.backMassageActive) {
            // 检查敲背是否完成（所有圈都消失后1秒）
            if (this.scrubbingSystem.isComplete(this.currentNPC, this) && !this.completionTimer) {
                this.completionTimer = setTimeout(() => {
                    this.completeGame();
                    this.completionTimer = null;
                }, 100);
            }
        }
        
        // 检查是否失败（只有在游戏未完成时才检查）
        if (!this.gameCompleted && this.currentNPC && this.currentNPC.tolerance <= 0 && !this.completionTimer) {
            this.completionTimer = setTimeout(() => {
                this.completeGame();
                this.completionTimer = null;
            }, 500);
        }
        
        // UI现在在canvas内绘制，不再更新DOM元素
    }
    
    renderIsometricBackground(ctx, width, height) {
        // 使用背景图片
        if (this.backgroundImage) {
            ctx.drawImage(this.backgroundImage, 0, 0, width, height);
        } else {
            // 如果图片未加载，显示纯黄色背景作为后备
            ctx.fillStyle = '#FFFF00';
            ctx.fillRect(0, 0, width, height);
        }
    }
    
    render() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // 绘制背景（使用图片）
        this.renderIsometricBackground(this.ctx, this.width, this.height);
        
        // 绘制搓澡系统（包含NPC、床、污垢等）
        this.scrubbingSystem.render(this.ctx, this.currentNPC, this.width, this.height);
        
        // 绘制手部（即使不在拖拽状态也显示）
        if (!this.scrubbingSystem.isDragging) {
            this.scrubbingSystem.renderHand(this.ctx);
        }
        
        // 绘制进度提示（在canvas底部）
        // 敲背模式下隐藏左下角数据提示
        if (this.currentNPC && !this.scrubbingSystem.backMassageActive) {
            // 如果是盐搓模式，显示盐搓进度
            if (this.scrubbingSystem.saltScrubActive) {
                const saltBlocks = this.scrubbingSystem.saltBlocks || [];
                const rubbedCount = saltBlocks.filter(block => block.rubbed).length;
                const totalSaltBlocks = saltBlocks.length;
                const waterUsed = this.scrubbingSystem.saltScrubWaterUsed ? 1 : 0;
                
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                this.ctx.fillRect(20, this.height - 40, 350, 30);
                this.ctx.fillStyle = '#fff';
                this.ctx.font = '16px Arial';
                this.ctx.textAlign = 'left';
                this.ctx.fillText(`盐搓进度: ${rubbedCount}/${totalSaltBlocks} ${waterUsed}/1冲水`, 30, this.height - 18);
            } else {
                // 计算剩余污垢总数（矩形数量*层数）
                const remainingTotalLayers = this.currentNPC.dirtBlocks
                    .filter(block => block.active)
                    .reduce((sum, block) => sum + (block.layers || 0), 0);
                
                const totalTotalLayers = this.currentNPC.dirtBlocks
                    .reduce((sum, block) => sum + (block.maxLayers || 0), 0);
                
                const progress = totalTotalLayers > 0 ? ((totalTotalLayers - remainingTotalLayers) / totalTotalLayers * 100).toFixed(0) : 100;
                
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                this.ctx.fillRect(20, this.height - 40, 350, 30);
                this.ctx.fillStyle = '#fff';
                this.ctx.font = '16px Arial';
                this.ctx.textAlign = 'left';
                this.ctx.fillText(`清洁度: ${progress}% (${totalTotalLayers - remainingTotalLayers}/${totalTotalLayers}污垢)`, 30, this.height - 18);
            }
        }
        
        // 在游戏画面内绘制金钱和耐受度
        this.renderInGameUI();
        
        // 隐藏调试信息（位置和大小信息）
        if (false && this.currentNPC) {
            const parts = this.currentNPC.bodyParts;
            const bodyX = this.width / 2;
            const bodyY = this.height / 2 - 80;
            
            // 调试信息面板背景
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            this.ctx.fillRect(this.width - 320, 20, 300, 400);
            
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '12px monospace';
            this.ctx.textAlign = 'left';
            
            let yOffset = 40;
            const lineHeight = 18;
            
            // 标题
            this.ctx.font = 'bold 14px monospace';
            this.ctx.fillText('调试信息 - 位置和大小', this.width - 310, yOffset);
            yOffset += lineHeight * 2;
            this.ctx.font = '12px monospace';
            
            // 身体部位信息
            this.ctx.fillText('=== 身体部位 ===', this.width - 310, yOffset);
            yOffset += lineHeight;
            
            this.ctx.fillText(`身体中心: (${bodyX.toFixed(0)}, ${bodyY.toFixed(0)})`, this.width - 310, yOffset);
            yOffset += lineHeight;
            
            this.ctx.fillText(`背部: x=${parts.torso.x.toFixed(0)} y=${parts.torso.y.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight;
            this.ctx.fillText(`  宽=${parts.torso.width.toFixed(0)} 高=${parts.torso.height.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight;
            
            this.ctx.fillText(`左臂: x=${parts.leftArm.x.toFixed(0)} y=${parts.leftArm.y.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight;
            this.ctx.fillText(`  宽=${parts.leftArm.width.toFixed(0)} 高=${parts.leftArm.height.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight;
            
            this.ctx.fillText(`右臂: x=${parts.rightArm.x.toFixed(0)} y=${parts.rightArm.y.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight;
            this.ctx.fillText(`  宽=${parts.rightArm.width.toFixed(0)} 高=${parts.rightArm.height.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight;
            
            this.ctx.fillText(`左腿: x=${parts.leftLeg.x.toFixed(0)} y=${parts.leftLeg.y.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight;
            this.ctx.fillText(`  宽=${parts.leftLeg.width.toFixed(0)} 高=${parts.leftLeg.height.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight;
            
            this.ctx.fillText(`右腿: x=${parts.rightLeg.x.toFixed(0)} y=${parts.rightLeg.y.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight;
            this.ctx.fillText(`  宽=${parts.rightLeg.width.toFixed(0)} 高=${parts.rightLeg.height.toFixed(0)}`, this.width - 310, yOffset);
            yOffset += lineHeight * 2;
            
            // 水桶信息
            this.ctx.fillText('=== 水桶按钮 ===', this.width - 310, yOffset);
            yOffset += lineHeight;
            
            const waterButton = document.getElementById('water-button');
            if (waterButton) {
                const rect = waterButton.getBoundingClientRect();
                const canvasRect = this.canvas.getBoundingClientRect();
                const buttonX = rect.left - canvasRect.left;
                const buttonY = rect.top - canvasRect.top;
                
                this.ctx.fillText(`位置: (${buttonX.toFixed(0)}, ${buttonY.toFixed(0)})`, this.width - 310, yOffset);
                yOffset += lineHeight;
                this.ctx.fillText(`大小: ${rect.width.toFixed(0)}x${rect.height.toFixed(0)}`, this.width - 310, yOffset);
                yOffset += lineHeight;
                this.ctx.fillText(`CSS: bottom=${waterButton.style.bottom}`, this.width - 310, yOffset);
                yOffset += lineHeight;
                this.ctx.fillText(`CSS: left=${waterButton.style.left}`, this.width - 310, yOffset);
            }
        }
    }
}

// 游戏主循环
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.gameManager = new GameManager(this.canvas);
        
        // 将游戏实例保存到全局，供重新开始按钮使用
        window.gameInstance = this;
        
        this.lastTime = performance.now();
        this.gameLoop();
    }
    
    gameLoop(currentTime = performance.now()) {
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        const dt = Math.min(deltaTime, 0.1);
        
        this.gameManager.update(dt);
        this.gameManager.render();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// 启动游戏
window.addEventListener('load', () => {
    // 检测是否在PWA模式下运行
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                         window.navigator.standalone || 
                         document.referrer.includes('android-app://');
    
    if (isStandalone) {
        console.log('游戏在App模式下运行');
        // 可以添加App模式特定的设置
        document.body.style.overflow = 'hidden';
    }
    
    new Game();
});

// 处理安装提示
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    // 阻止默认的安装提示
    e.preventDefault();
    deferredPrompt = e;
    
    // 可以显示自定义的安装按钮
    console.log('可以安装为App');
    
    // 显示安装提示（可选）
    // showInstallButton();
});

// 监听App安装
window.addEventListener('appinstalled', () => {
    console.log('游戏已安装为App');
    deferredPrompt = null;
});
