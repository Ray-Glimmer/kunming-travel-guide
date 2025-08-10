// 高德地图配置和初始化
let map;
let markers = [];

// 配置高德地图安全密钥（必须在AMapLoader之前设置）
window._AMapSecurityConfig = {
    securityJsCode: '32c292bcadb45f578c649d1291734860'
};

// 高德地图配置
const AMAP_CONFIG = {
    key: 'abb8d66cc0aca6272341faa9091f4bb0',
    version: '2.0',
    plugins: ['AMap.Scale', 'AMap.ToolBar'] // 按需加载插件，移除不必要的AMap.Driving
};

// 景点数据 - 使用高德地图MCP服务获取的真实坐标和POI ID
const attractions = [
    {
        name: '翠湖公园',
        position: [102.703689, 25.048474],
        description: '春城绿宝石，城中之玉',
        time: '14:00-15:30',
        icon: '🌸',
        district: '五华区',
        poiId: 'B0367065BF',
        address: '翠湖南路67号',
        naviUrl: 'amapuri://navi?sourceApplication=amap_mcp&lon=102.703689&lat=25.048474&dev=1&style=2'
    },
    {
        name: '滇池海埂公园',
        position: [102.658412, 24.958925],
        description: '滇池明珠，浪漫海岸',
        time: '16:00-17:30',
        icon: '🌊',
        district: '西山区',
        poiId: 'B036702E39',
        address: '滇池路1318号',
        naviUrl: 'amapuri://navi?sourceApplication=amap_mcp&lon=102.658412&lat=24.958925&dev=1&style=2'
    },
    {
        name: '西山风景区',
        position: [102.628595, 24.964622],
        description: '滇池之巅，日落胜景',
        time: '18:00-19:00',
        icon: '🏔️',
        district: '西山区',
        poiId: 'B0367065GU',
        address: '西山公路',
        naviUrl: 'amapuri://navi?sourceApplication=amap_mcp&lon=102.628595&lat=24.964622&dev=1&style=2'
    }
];

// 路线数据 - 使用MCP获取的真实路线信息
const routeData = {
    route1: {
        from: '翠湖公园',
        to: '海埂公园',
        distance: '13.9公里',
        duration: '52分钟',
        description: '途经五一路、金碧路、滇池路'
    },
    route2: {
        from: '海埂公园',
        to: '西山龙门',
        distance: '13.5公里',
        duration: '61分钟',
        description: '途经望海路、西山公路'
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    addScrollAnimations();
    addCardHoverEffects();
    addAttractionCardClickEvents();
});

// 初始化地图 - 使用AMapLoader异步加载
function initMap() {
    // 检查AMapLoader是否可用
    if (typeof AMapLoader === 'undefined') {
        console.log('AMapLoader未加载，显示静态地图');
        showStaticMap();
        return;
    }

    console.log('开始异步加载高德地图API...');
    
    // 使用AMapLoader异步加载地图API
    AMapLoader.load(AMAP_CONFIG)
        .then((AMap) => {
            console.log('高德地图API加载成功，初始化地图');
            createMapInstance(AMap);
        })
        .catch((error) => {
            console.error('高德地图API加载失败:', error);
            showStaticMapWithApiInfo();
        });
}

// 创建地图实例
function createMapInstance(AMap) {
    try {
        // 创建地图实例 - 使用MCP获取的真实坐标作为中心点
        map = new AMap.Map('map-container', {
            zoom: 11,
            center: [102.6700, 25.0000], // 昆明市中心
            mapStyle: 'amap://styles/fresh', // 清新风格
            viewMode: '2D',
            resizeEnable: true, // 允许地图自适应容器大小变化
            rotateEnable: false, // 禁用旋转，提高性能
            pitchEnable: false, // 禁用倾斜，提高性能
            buildingAnimation: false, // 禁用建筑动画，提高性能
            expandZoomRange: true, // 扩展缩放范围
            zooms: [3, 18] // 设置缩放范围
        });

        // 地图加载完成后的回调
        map.on('complete', function() {
            console.log('地图初始化完成');
            
            // 添加地图控件
            addMapControls(AMap);
            
            // 添加景点标记 - 使用MCP获取的真实坐标
            addAttractionMarkers(AMap);
            
            // 绘制路线 - 使用MCP获取的路线数据
            drawRouteWithMCPData(AMap);
        });

        // 添加错误处理
        map.on('error', function(error) {
            console.error('地图运行错误:', error);
        });

    } catch (error) {
        console.error('地图实例创建失败:', error);
        showStaticMap();
    }
}

// 添加地图控件
function addMapControls(AMap) {
    try {
        // 添加比例尺（轻量化配置）
        const scale = new AMap.Scale({
            position: 'LB',
            visible: true
        });
        map.addControl(scale);

        // 添加工具条（只保留必要功能）
        const toolbar = new AMap.ToolBar({
            position: 'RT',
            ruler: false, // 禁用测距功能，减少资源占用
            direction: false // 禁用方向功能，减少资源占用
        });
        map.addControl(toolbar);

        console.log('地图控件添加成功');
    } catch (error) {
        console.warn('地图控件添加失败:', error);
    }
}

// 显示带API配置信息的静态地图
function showStaticMapWithApiInfo() {
    const mapContainer = document.getElementById('map-container');
    mapContainer.innerHTML = `
        <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: linear-gradient(135deg, #ddd6fe, #c7d2fe); color: #6366f1; text-align: center; padding: 20px;">
            <div style="font-size: 3rem; margin-bottom: 20px;">🗺️</div>
            <h3 style="margin-bottom: 15px; color: #4f46e5;">昆明下午游路线图</h3>
            
            <div style="background: rgba(255,255,255,0.95); padding: 20px; border-radius: 15px; max-width: 500px; margin-bottom: 20px;">
                <div style="background: #fef3c7; padding: 15px; border-radius: 10px; margin-bottom: 15px; border-left: 4px solid #f59e0b;">
                    <h4 style="margin: 0 0 10px 0; color: #92400e;">💡 动态地图配置说明</h4>
                    <p style="margin: 0; font-size: 0.9rem; color: #92400e;">
                        当前显示静态地图。如需启用动态交互地图，请：<br>
                        1. 申请高德地图API密钥<br>
                        2. 替换HTML中的 "YOUR_AMAP_KEY"<br>
                        3. 刷新页面即可看到动态地图
                    </p>
                </div>
                
                <div style="margin-bottom: 15px; padding: 12px; background: #f0f9ff; border-radius: 8px; border-left: 4px solid #0ea5e9;">
                    <strong>🌸 翠湖公园</strong><br>
                    <small>14:00-15:30 | 五华区 | 免费</small>
                </div>
                <div style="text-align: center; margin: 10px 0; color: #6b7280; font-size: 0.9rem;">
                    ↓ ${routeData.route1.distance} | ${routeData.route1.duration}<br>
                    <span style="font-size: 0.8rem;">${routeData.route1.description}</span>
                </div>
                <div style="margin-bottom: 15px; padding: 12px; background: #f0fdf4; border-radius: 8px; border-left: 4px solid #22c55e;">
                    <strong>🌊 海埂公园</strong><br>
                    <small>16:00-17:30 | 西山区 | 8元</small>
                </div>
                <div style="text-align: center; margin: 10px 0; color: #6b7280; font-size: 0.9rem;">
                    ↓ ${routeData.route2.distance} | ${routeData.route2.duration}<br>
                    <span style="font-size: 0.8rem;">${routeData.route2.description}</span>
                </div>
                <div style="padding: 12px; background: #fef3c7; border-radius: 8px; border-left: 4px solid #f59e0b;">
                    <strong>🏔️ 西山龙门</strong><br>
                    <small>18:00-19:00 | 西山区 | 40元</small>
                </div>
            </div>
            
            <div style="margin-top: 20px; display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;">
                <button onclick="openAmapRoute()" style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 10px 20px; border-radius: 20px; cursor: pointer; font-size: 0.9rem;">
                    📱 在高德地图中查看
                </button>
                <button onclick="copyRouteInfo()" style="background: linear-gradient(135deg, #fd79a8, #e84393); color: white; border: none; padding: 10px 20px; border-radius: 20px; cursor: pointer; font-size: 0.9rem;">
                    📋 复制路线信息
                </button>
            </div>
            <p style="margin-top: 15px; font-size: 0.8rem; opacity: 0.8;">
                💡 当前使用MCP服务提供的真实路线数据
            </p>
        </div>
    `;
}

// 显示静态地图替代方案
function showStaticMap() {
    const mapContainer = document.getElementById('map-container');
    mapContainer.innerHTML = `
        <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: linear-gradient(135deg, #ddd6fe, #c7d2fe); color: #6366f1; text-align: center; padding: 20px;">
            <div style="font-size: 3rem; margin-bottom: 20px;">🗺️</div>
            <h3 style="margin-bottom: 15px; color: #4f46e5;">昆明下午游路线图</h3>
            <div style="background: rgba(255,255,255,0.9); padding: 20px; border-radius: 15px; max-width: 450px;">
                <div style="margin-bottom: 15px; padding: 12px; background: #f0f9ff; border-radius: 8px; border-left: 4px solid #0ea5e9;">
                    <strong>🌸 翠湖公园</strong><br>
                    <small>14:00-15:30 | 五华区 | 免费</small>
                </div>
                <div style="text-align: center; margin: 10px 0; color: #6b7280; font-size: 0.9rem;">
                    ↓ ${routeData.route1.distance} | ${routeData.route1.duration}<br>
                    <span style="font-size: 0.8rem;">${routeData.route1.description}</span>
                </div>
                <div style="margin-bottom: 15px; padding: 12px; background: #f0fdf4; border-radius: 8px; border-left: 4px solid #22c55e;">
                    <strong>🌊 海埂公园</strong><br>
                    <small>16:00-17:30 | 西山区 | 8元</small>
                </div>
                <div style="text-align: center; margin: 10px 0; color: #6b7280; font-size: 0.9rem;">
                    ↓ ${routeData.route2.distance} | ${routeData.route2.duration}<br>
                    <span style="font-size: 0.8rem;">${routeData.route2.description}</span>
                </div>
                <div style="padding: 12px; background: #fef3c7; border-radius: 8px; border-left: 4px solid #f59e0b;">
                    <strong>🏔️ 西山龙门</strong><br>
                    <small>18:00-19:00 | 西山区 | 40元</small>
                </div>
            </div>
            <div style="margin-top: 20px; display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;">
                <button onclick="openAmapRoute()" style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 10px 20px; border-radius: 20px; cursor: pointer; font-size: 0.9rem;">
                    📱 在高德地图中查看
                </button>
                <button onclick="copyRouteInfo()" style="background: linear-gradient(135deg, #fd79a8, #e84393); color: white; border: none; padding: 10px 20px; border-radius: 20px; cursor: pointer; font-size: 0.9rem;">
                    📋 复制路线信息
                </button>
            </div>
            <p style="margin-top: 15px; font-size: 0.8rem; opacity: 0.8;">
                💡 点击上方按钮可在高德地图APP中查看详细路线
            </p>
        </div>
    `;
}

// 添加景点标记
function addAttractionMarkers(AMap) {
    attractions.forEach((attraction, index) => {
        // 创建自定义标记
        const marker = new AMap.Marker({
            position: new AMap.LngLat(attraction.position[0], attraction.position[1]),
            title: attraction.name,
            content: createMarkerContent(attraction, index + 1),
            offset: new AMap.Pixel(-25, -50),
            zIndex: 100 + index
        });

        // 添加点击事件
        marker.on('click', function() {
            showAttractionInfo(attraction);
        });

        map.add(marker);
        markers.push(marker);
    });
}

// 创建标记内容
function createMarkerContent(attraction, index) {
    return `
        <div style="
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            padding: 8px 12px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: bold;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
            cursor: pointer;
            transform: scale(1);
            transition: transform 0.2s ease;
        " onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
            ${index}. ${attraction.icon} ${attraction.name}
        </div>
    `;
}

// 使用MCP数据绘制动态路线
function drawRouteWithMCPData(AMap) {
    if (attractions.length < 2) return;

    console.log('开始绘制路线，使用MCP提供的路线数据');
    
    // 由于API限制，我们使用美观的路线绘制方式
    // 结合MCP获取的真实路线信息进行可视化
    drawEnhancedRoute(AMap);
}

// 绘制增强版路线（结合MCP数据）
function drawEnhancedRoute(AMap) {
    const path = attractions.map(attraction => 
        new AMap.LngLat(attraction.position[0], attraction.position[1])
    );
    
    // 创建主路线（优化性能配置）
    const mainPolyline = new AMap.Polyline({
        path: path,
        strokeColor: '#667eea',
        strokeWeight: 6,
        strokeOpacity: 0.8,
        strokeStyle: 'solid',
        lineJoin: 'round',
        lineCap: 'round',
        zIndex: 100,
        geodesic: false, // 禁用大地线，提高性能
        showDir: false // 禁用方向箭头，提高性能
    });

    // 创建路线阴影效果（轻量化）
    const shadowPolyline = new AMap.Polyline({
        path: path,
        strokeColor: '#000000',
        strokeWeight: 8,
        strokeOpacity: 0.15, // 降低透明度，减少渲染负担
        strokeStyle: 'solid',
        lineJoin: 'round',
        lineCap: 'round',
        zIndex: 99,
        geodesic: false,
        showDir: false
    });

    map.add([shadowPolyline, mainPolyline]);
    
    // 添加路线信息窗口
    addRouteInfoWindows(AMap);
    
    // 调整地图视野以包含所有点（优化边距）
    map.setFitView([mainPolyline], false, [30, 30, 30, 30]);
    
    console.log('增强版路线绘制完成，包含MCP真实数据');
}

// 添加路线信息窗口
function addRouteInfoWindows(AMap) {
    // 第一段路线中点信息
    const midPoint1 = new AMap.LngLat(
        (attractions[0].position[0] + attractions[1].position[0]) / 2,
        (attractions[0].position[1] + attractions[1].position[1]) / 2
    );
    
    const routeMarker1 = new AMap.Marker({
        position: midPoint1,
        content: `
            <div style="
                background: linear-gradient(135deg, #4facfe, #00f2fe);
                color: white;
                padding: 6px 10px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 600;
                box-shadow: 0 2px 8px rgba(79, 172, 254, 0.3);
                cursor: pointer;
                white-space: nowrap;
                font-family: -apple-system, BlinkMacSystemFont, sans-serif;
            ">
                🚗 ${routeData.route1.distance} | ${routeData.route1.duration}
            </div>
        `,
        offset: new AMap.Pixel(-45, -12),
        zIndex: 200
    });

    // 第二段路线中点信息
    const midPoint2 = new AMap.LngLat(
        (attractions[1].position[0] + attractions[2].position[0]) / 2,
        (attractions[1].position[1] + attractions[2].position[1]) / 2
    );
    
    const routeMarker2 = new AMap.Marker({
        position: midPoint2,
        content: `
            <div style="
                background: linear-gradient(135deg, #fa709a, #fee140);
                color: white;
                padding: 6px 10px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 600;
                box-shadow: 0 2px 8px rgba(250, 112, 154, 0.3);
                cursor: pointer;
                white-space: nowrap;
                font-family: -apple-system, BlinkMacSystemFont, sans-serif;
            ">
                🚗 ${routeData.route2.distance} | ${routeData.route2.duration}
            </div>
        `,
        offset: new AMap.Pixel(-45, -12),
        zIndex: 200
    });

    map.add([routeMarker1, routeMarker2]);
}

// 绘制简单路线（备用方案）
function drawSimpleRoute() {
    const path = attractions.map(attraction => attraction.position);
    
    const polyline = new AMap.Polyline({
        path: path,
        strokeColor: '#667eea',
        strokeWeight: 4,
        strokeOpacity: 0.8,
        strokeStyle: 'solid',
        lineJoin: 'round',
        lineCap: 'round'
    });

    map.add(polyline);
    
    // 调整地图视野以包含所有点
    map.setFitView([polyline]);
    console.log('简单路线绘制完成');
}

// 显示景点信息
function showAttractionInfo(attraction) {
    const infoWindow = new AMap.InfoWindow({
        content: `
            <div style="padding: 15px; max-width: 250px;">
                <h3 style="margin: 0 0 10px 0; color: #2c3e50;">${attraction.icon} ${attraction.name}</h3>
                <p style="margin: 0 0 8px 0; color: #7f8c8d; font-style: italic;">${attraction.description}</p>
                <p style="margin: 0; color: #e74c3c; font-weight: bold;">⏰ ${attraction.time}</p>
            </div>
        `,
        offset: new AMap.Pixel(0, -30)
    });
    
    infoWindow.open(map, attraction.position);
}

// 添加滚动动画
function addScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // 观察所有需要动画的元素
    const animatedElements = document.querySelectorAll('.attraction-card, .info-card, .timeline-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// 添加卡片悬停效果
function addCardHoverEffects() {
    const cards = document.querySelectorAll('.attraction-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// 添加景点卡片点击跳转功能
function addAttractionCardClickEvents() {
    const attractionCards = document.querySelectorAll('.attraction-card');
    
    attractionCards.forEach((card, index) => {
        // 添加点击样式
        card.style.cursor = 'pointer';
        card.style.transition = 'all 0.3s ease';
        
        // 添加点击事件
        card.addEventListener('click', function() {
            const attraction = attractions[index];
            if (attraction) {
                openAttractionInAmap(attraction);
            }
        });
        
        // 添加点击反馈效果
        card.addEventListener('mousedown', function() {
            this.style.transform = 'translateY(-2px) scale(0.98)';
        });
        
        card.addEventListener('mouseup', function() {
            this.style.transform = 'translateY(-5px) scale(1)';
        });
    });
}

// 在高德地图中打开指定景点
function openAttractionInAmap(attraction) {
    // 创建选择弹窗
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: fadeIn 0.3s ease;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            max-width: 400px;
            width: 90%;
            text-align: center;
            animation: slideIn 0.3s ease;
        ">
            <h3 style="margin: 0 0 20px 0; color: #333; font-size: 1.2rem;">
                ${attraction.icon} ${attraction.name}
            </h3>
            <p style="margin: 0 0 25px 0; color: #666; line-height: 1.5;">
                ${attraction.description}<br>
                <small style="color: #999;">${attraction.address}</small>
            </p>
            <div style="display: flex; gap: 15px; justify-content: center;">
                <button onclick="viewAttractionDetail('${attraction.poiId}', '${attraction.name}')" style="
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    color: white;
                    border: none;
                    padding: 12px 20px;
                    border-radius: 25px;
                    cursor: pointer;
                    font-size: 0.9rem;
                    font-weight: 500;
                    transition: transform 0.2s ease;
                " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                    📍 查看详情
                </button>
                <button onclick="navigateToAttraction('${attraction.naviUrl}', '${attraction.name}')" style="
                    background: linear-gradient(135deg, #4facfe, #00f2fe);
                    color: white;
                    border: none;
                    padding: 12px 20px;
                    border-radius: 25px;
                    cursor: pointer;
                    font-size: 0.9rem;
                    font-weight: 500;
                    transition: transform 0.2s ease;
                " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                    🧭 直接导航
                </button>
            </div>
            <button onclick="closeModal()" style="
                position: absolute;
                top: 10px;
                right: 15px;
                background: none;
                border: none;
                font-size: 1.5rem;
                color: #999;
                cursor: pointer;
                padding: 5px;
            ">×</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // 点击背景关闭弹窗
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
    
    // 添加全局函数
    window.closeModal = function() {
        document.body.removeChild(modal);
    };
    
    window.viewAttractionDetail = function(poiId, name) {
        const detailUrl = `https://uri.amap.com/poi?id=${poiId}&name=${encodeURIComponent(name)}&src=myapp&coordinate=gaode&callnative=1`;
        window.open(detailUrl, '_blank');
        showNotification(`正在为您打开${name}的详细信息...`);
        document.body.removeChild(modal);
    };
    
    window.navigateToAttraction = function(naviUrl, name) {
        window.location.href = naviUrl;
        showNotification(`正在为您启动到${name}的导航...`);
        document.body.removeChild(modal);
    };
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    @keyframes slideIn {
        from { transform: translateY(-20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
`;
document.head.appendChild(style);

// 显示通知信息
function showNotification(message) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        font-size: 14px;
        font-weight: 500;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // 3秒后自动隐藏
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 平滑滚动到指定元素
function scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// 获取实时天气信息（模拟）
function updateWeatherInfo() {
    // 这里可以集成真实的天气API
    const weatherData = {
        temperature: '25°C',
        description: '阵雨转阴，微风',
        tip: '建议携带雨伞，温度适宜'
    };
    
    const weatherTemp = document.querySelector('.weather-temp');
    const weatherDesc = document.querySelector('.weather-desc');
    const weatherTip = document.querySelector('.weather-tip');
    
    if (weatherTemp) weatherTemp.textContent = weatherData.temperature;
    if (weatherDesc) weatherDesc.textContent = weatherData.description;
    if (weatherTip) weatherTip.textContent = weatherData.tip;
}

// 添加打印功能
function printItinerary() {
    window.print();
}

// 分享功能
function shareItinerary() {
    if (navigator.share) {
        navigator.share({
            title: '8.13昆明下午浪漫之旅',
            text: '为你精心规划的昆明下午旅行攻略',
            url: window.location.href
        });
    } else {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(window.location.href).then(() => {
            alert('链接已复制到剪贴板！');
        });
    }
}

// 添加返回顶部按钮
function addBackToTopButton() {
    const backToTopBtn = document.createElement('button');
    backToTopBtn.innerHTML = '↑';
    backToTopBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border: none;
        font-size: 20px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        opacity: 0;
        transition: opacity 0.3s ease;
        z-index: 1000;
    `;
    
    document.body.appendChild(backToTopBtn);
    
    // 监听滚动事件
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopBtn.style.opacity = '1';
        } else {
            backToTopBtn.style.opacity = '0';
        }
    });
    
    // 点击返回顶部
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// 页面加载完成后添加返回顶部按钮
document.addEventListener('DOMContentLoaded', () => {
    addBackToTopButton();
});

// 错误处理
window.addEventListener('error', (e) => {
    console.error('页面错误:', e.error);
});

// 打开高德地图路线
function openAmapRoute() {
    // 使用MCP生成的高德地图链接
    const amapUrl = 'amapuri://workInAmap/createWithToken?polymericId=mcp_746abd0226804159ac34a92f6a97d99d&from=MCP';
    
    // 尝试打开高德地图APP
    window.location.href = amapUrl;
    
    // 如果无法打开APP，提示用户
    setTimeout(() => {
        alert('请确保已安装高德地图APP，或复制以下链接在高德地图中打开：\n' + amapUrl);
    }, 1000);
}

// 复制路线信息
function copyRouteInfo() {
    const routeInfo = `
🌸 昆明下午浪漫之旅路线 🌸

📍 第一站：翠湖公园 (14:00-15:30)
地址：昆明市五华区
门票：免费
特色：春城绿宝石，城中之玉

🚗 路线1：翠湖公园 → 海埂公园
距离：${routeData.route1.distance}
时间：${routeData.route1.duration}
路线：${routeData.route1.description}

📍 第二站：海埂公园 (16:00-17:30)
地址：昆明市西山区
门票：8元
特色：滇池明珠，浪漫海岸

🚗 路线2：海埂公园 → 西山龙门
距离：${routeData.route2.distance}
时间：${routeData.route2.duration}
路线：${routeData.route2.description}

📍 第三站：西山龙门 (18:00-19:00)
地址：昆明市西山区
门票：40元
特色：滇池之巅，日落胜景

💕 愿你们有一个美好的下午时光！
    `.trim();
    
    navigator.clipboard.writeText(routeInfo).then(() => {
        alert('路线信息已复制到剪贴板！');
    }).catch(() => {
        // 如果复制失败，显示文本供用户手动复制
        const textarea = document.createElement('textarea');
        textarea.value = routeInfo;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('路线信息已复制到剪贴板！');
    });
}

// 导出函数供HTML使用
window.scrollToElement = scrollToElement;
window.printItinerary = printItinerary;
window.shareItinerary = shareItinerary;
window.openAmapRoute = openAmapRoute;
window.copyRouteInfo = copyRouteInfo;