## 动画与物理
{: #physics}

### 驯鹿与雪橇的转向和牵引
{: #turn}

我把转弯分两步算。先确定整队的飞行路线，再算四头鹿和雪橇各自的姿态。

<figure class="turn" id="demo"><div><iframe loading="lazy" title="转弯、反打与回正的双机位实录" src="/public/christmas-present/turn/index.html"></iframe></div><figcaption>第 4.2 秒，领鹿已经向左，车身仍朝右，夹角约 53°。切到侧后机位，可以看同一时刻的乘员动作。<a href="/public/christmas-present/turn/index.html">单独看实录</a></figcaption></figure>

**转向与侧滑**　按下方向键，领鹿先转。车头根据两者的朝向差调整转速。反向打舵时，车头还要先抵消原来的转速。侧滑速度单独计算，所以车头转过来后，雪橇还会向弯外滑一段。

**牵引结构**　挽带拉动平衡横木。横木中央和雪橇车头各有一个铰接点，中间用一根定长的挽杆连接。两端可以独立转动。

<figure id="linkage"><iframe loading="lazy" title="鹿车牵引白盒模型，可切换斜视和俯视" src="/public/christmas-present/linkage.html?v=10"></iframe><figcaption>四个小方块代表鹿队，大方块代表雪橇。箭头标出朝向，空心圆表示铰接点。点「急刹」再点「加速」，观察挽带的松紧。读数来自简化模型。<a href="/public/christmas-present/linkage.html">单独操作</a></figcaption></figure>

挽带只能受拉。用 <var>d</var> 表示超出自然长度的距离，<var>v</var> 表示伸长速度。松弛时拉力为零，拉紧时按游戏里的公式 <code>F = max(0, 75d + 5v)</code> 计算。

**缰绳**　我把绳子分成一串点，约束相邻两点的距离，再逐点计算下垂、风力和鹿背碰撞。挽具和缰绳的摆动只影响画面，航线和弹道仍由飞行与射击系统计算。

### 圣诞老人的乘坐惯性
{: #bench}

座椅在车尾附近。转弯时，车身的旋转会让座椅横向移动。只用整队的飞行速度，算不出这部分晃动。

<figure class=""><a class="zoom" href="/public/christmas-present/ride/seat-042.webp"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/ride/seat-042.webp" alt="侧后方看长凳上的圣诞老人"></a><div class="choices" role="group" aria-label="切换对照画面"><a href="/public/christmas-present/ride/seat-034.webp" aria-current="false">3.4 秒</a><a href="/public/christmas-present/ride/seat-042.webp" aria-current="true">4.2 秒</a><a href="/public/christmas-present/ride/seat-060.webp" aria-current="false">6.0 秒</a></div><figcaption>同一次转弯。以椅背为参照，比较腰带和帽尖的横向位移。</figcaption></figure>

我在长凳上取一个点，用它相对整队的位移除以帧间隔，再加上整队的速度，得到座椅速度。相邻两帧的速度差除以帧间隔，就是座椅加速度。

<figure class=""><a class="zoom" href="/public/christmas-present/ride/side-024.webp"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/ride/side-024.webp" alt="按 X 减速时身体前倾"></a><div class="choices" role="group" aria-label="切换对照画面"><a href="/public/christmas-present/ride/side-020.webp" aria-current="false">2.0 秒</a><a href="/public/christmas-present/ride/side-022.webp" aria-current="false">2.2 秒</a><a href="/public/christmas-present/ride/side-024.webp" aria-current="true">2.4 秒</a></div><figcaption>直飞时在第 2 秒按下减速键 <code>X</code>。对照三帧中肩膀与靠背的距离。</figcaption></figure>

把加速度转到车身坐标系后，分别用阻尼弹簧计算髋部位移、背部倾斜和头部摆动。髋部左右各有 24 厘米的活动范围。急刹时髋部先回稳，头还会继续向前点一下。

<figure class="motion" id="rider-lab"><iframe loading="lazy" title="座椅加速度与乘员惯性" src="/public/christmas-present/motion.html?demo=rider&amp;v=12"></iframe><figcaption>急刹时身体前倾，加速时后仰，右转时向左倾。虚线标出静止位置，箭头标出车头和左侧。白盒回放用游戏乘员算法预先算出的动作，座椅加速度为设定值，按半速播放。</figcaption></figure>

### 坐姿与站姿切换
{: #stance}

枪口偏离车头约 60° 时，圣诞老人起身转向。转回来要收到约 49° 以内才坐下。两个阈值相差 11°，可以避免鼠标在临界位置小幅移动时反复触发起坐。

<figure class=""><a class="zoom" href="/public/christmas-present/aim/rising.jpg"><img loading="lazy" width="1600" height="900" src="/public/christmas-present/aim/rising.jpg" alt="移动鼠标转身时自动起立"></a><div class="choices" role="group" aria-label="切换对照画面"><a href="/public/christmas-present/aim/seated.jpg" aria-current="false">坐姿</a><a href="/public/christmas-present/aim/turned.jpg" aria-current="false">左转</a><a href="/public/christmas-present/aim/rising.jpg" aria-current="true">起身</a><a href="/public/christmas-present/aim/auto-up.jpg" aria-current="false">站立</a></div><figcaption>只移动鼠标，枪口从朝前转到左侧约 94°。四帧都没有按右键。</figcaption></figure>

站起后，身体支点从座椅移到脚底。膝盖和脚踝随车身晃动，倾斜幅度较大时再调整落脚点。

### 持枪姿势与手臂逆向运动学
{: #arms}

我先按瞄准方向摆好枪，确定左右手的握点。再根据肩膀、手腕的位置和上下臂长度，用逆向运动学（IK）求出手肘的位置。指定肘尖方向后，车身晃动时手臂也能保持自然弯曲。

<figure class=""><a class="zoom" href="/public/christmas-present/ride/side-004.webp"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/ride/side-004.webp" alt="从侧面观察抵肩射击"></a><div class="choices" role="group" aria-label="切换对照画面"><a href="/public/christmas-present/ride/side-003.webp" aria-current="false">开枪前</a><a href="/public/christmas-present/ride/side-004.webp" aria-current="true">两发后</a></div><figcaption>对照开火前后两帧，沿枪托看右肩和手肘的位置。</figcaption></figure>

开火时，枪托先后移，枪口随后上抬。双手跟随握点，肩、头和躯干按不同速度响应。具体参数见[后坐力交互表](#ak-lab)。

### 驯鹿步态混合
{: #gait}

我参考疾驰的高速摄影，给前腿和后腿各选了八个关键姿势。四蹄依次落下的顺序是右后、左后、右前、左前。

<figure class="motion" id="gallop-lab"><iframe loading="lazy" title="驯鹿四蹄相位与步态混合" src="/public/christmas-present/motion.html?demo=gallop&amp;v=11"></iframe><figcaption>点四蹄的相位标记，逐个看落蹄顺序。暂停后拖动「收步」到「冲刺」的滑杆，比较同一时刻的步幅。白盒在三套源动作的关节位置之间插值，蹄尖为示意。源动作每圈 0.8 秒，这里慢放到 2.64 秒。</figcaption></figure>

在 Blender 里，我给收步、奔跑和冲刺各做了一个 24 帧的循环，先对齐落蹄时刻。游戏每帧从三套动作的同一进度取姿势，再按速度混合。加速时，驯鹿会接着迈完当前这一步。

<figure class=""><a class="zoom" href="/public/christmas-present/ride/deer-016.webp"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/ride/deer-016.webp" alt="加速和减速中的同一头鹿"></a><div class="choices" role="group" aria-label="切换对照画面"><a href="/public/christmas-present/ride/deer-016.webp" aria-current="true">加速中</a><a href="/public/christmas-present/ride/deer-022.webp" aria-current="false">减速 0.2 秒</a><a href="/public/christmas-present/ride/deer-024.webp" aria-current="false">减速 0.4 秒</a></div><figcaption>同一头鹿加速和减速时的实机画面。比较前蹄伸出的距离和后腿收起的幅度。</figcaption></figure>

### 驯鹿受惊动作
{: #startle}

四头鹿在枪响的同一帧受惊。从车前到队首，施加的初始冲量依次为 100%、80%、60%、40%。缩颈和压耳的动作叠加在当前步态上，连射时也不会打断迈步。

<figure class=""><a class="zoom" href="/public/christmas-present/ride/team-004.webp"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/ride/team-004.webp" alt="枪响时四头驯鹿的动作"></a><div class="choices" role="group" aria-label="切换对照画面"><a href="/public/christmas-present/ride/team-003.webp" aria-current="false">开枪前</a><a href="/public/christmas-present/ride/team-004.webp" aria-current="true">射击中</a><a href="/public/christmas-present/ride/team-006.webp" aria-current="false">停火后</a></div><figcaption>切换枪响前后的画面，对比最靠近雪橇的鹿与领鹿的耳朵和脖子。</figcaption></figure>

### 毛皮轮廓渲染
{: #fur}

我沿鹿背向外叠加几层薄壳。每一层只保留长度足以伸到这一层的毛，越靠外越稀疏，背光时就能看到毛尖。

<figure class="compact"><a class="zoom" href="/public/christmas-present/ride/fur-022.webp"><img loading="lazy" width="576" height="288" src="/public/christmas-present/ride/fur-022.webp" alt="驯鹿颈毛和尾毛的轮廓"></a><figcaption>实机画面的原尺寸局部。深色天空衬出了颈部白毛的边缘。</figcaption></figure>

每加一层都要多画一次毛皮。从雪橇到队首，四头鹿分别加 7、4、2、0 层，把细节留给离镜头最近的鹿。

## 城市与渲染
{: #city}

### 曼哈顿街区生成
{: #blocks}

先定下帝国大厦、布鲁克林大桥和中央公园的位置，再生成周围的街区。办公楼可以占据大半个街区，住宅沿街排成两列，中间留出院子。

<figure class=""><a class="zoom" href="/public/christmas-present/city/empire.jpg"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/city/empire.jpg" alt="帝国大厦与布鲁克林大桥"></a><div class="choices" role="group" aria-label="切换对照画面"><a href="/public/christmas-present/city/empire.jpg" aria-current="true">帝国大厦</a><a href="/public/christmas-present/city/bridge2.jpg" aria-current="false">布鲁克林大桥</a></div><figcaption>中城的帝国大厦和东河上的布鲁克林大桥。</figcaption></figure>

为了让玩家在进场时看见投递目标，我用起点、终点和半宽划出几段航道。生成普通楼房时，落在航道里的建筑要遵守对应的高度上限。

### 建筑材质与窗户灯光
{: #windows}

墙面、窗户和屋顶共用一套着色器。先根据墙面坐标算出楼层和窗格，再按每栋楼的亮灯比例、色温和整层照明规则生成灯光。

<figure class=""><a class="zoom" href="/public/christmas-present/city/cross.jpg"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/city/cross.jpg" alt="街角两面墙上的窗格"></a><figcaption>近处能看清独立的窗格，远处整层亮灯的办公室逐渐连成一条线。</figcaption></figure>

单扇窗缩到不足一个像素时，镜头稍微移动就容易闪烁。我按距离分档，每远一档就把窗格密度减半，保留的亮点仍固定在墙面上。

<figure class=""><a class="zoom" href="/public/christmas-present/city/square.jpg"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/city/square.jpg" alt="时代广场两侧的广告屏与路面"></a><figcaption>时代广场的广告屏和下方街面共用一份商区亮度分布。</figcaption></figure>

### 黄昏天际线与大气效果
{: #haze}

远处的雾偏蓝，朝晚霞的方向混入一点紫色。墙面随距离逐渐隐入雾中，亮窗保留得更久。低云穿过楼群，雪橇周围留出清晰的视野。

<figure class=""><a class="zoom" href="/public/christmas-present/city/high.jpg"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/city/high.jpg" alt="黄昏中的曼哈顿街区"></a><figcaption>沿大道向远处看，楼体轮廓逐渐变淡，灯光仍然可见。</figcaption></figure>

最后提取高亮区域，模糊后叠回原图，形成灯光周围的光晕。快速转动镜头时，再用运动模糊表现灯光的拖影。

### 路口车流与远近景切换
{: #taxi}

红灯转绿后，车辆按排队顺序依次起步。我用车辆在队列中的位置和信号灯已经运行的时间，算出每辆车当前的位置。

<figure class=""><a class="zoom" href="/public/christmas-present/city/car80.jpg"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/city/car80.jpg" alt="不同高度看同一条街道的车流"></a><div class="choices" role="group" aria-label="切换对照画面"><a href="/public/christmas-present/city/car80.jpg" aria-current="true">80 米</a><a href="/public/christmas-present/city/car45.jpg" aria-current="false">45 米</a><a href="/public/christmas-present/city/car25.jpg" aria-current="false">25 米</a><a href="/public/christmas-present/city/car12.jpg" aria-current="false">12 米</a></div><figcaption>从 80 米切换到 12 米，观察车灯、车影和立体车身。四个机位拍的是同一条街，拍摄时刻不同。</figcaption></figure>

我把车辆位置写进一张小贴图。远处的车灯、路面上的车影和近处的立体模型都按同一张时刻表更新。雪橇俯冲时，三种画法就能在同一位置交接。

## 打包与测试
{: #pack}

### 城市贴图的 RGB 通道复用
{: #rgb}

雪、砖和沥青只需要记录表面明暗，颜色由着色器决定。我用 MapSynth 生成三张可平铺的灰度纹理，分别写入一张 128 × 128 贴图的红、绿、蓝通道。

<figure class="compact"><a class="zoom" href="/public/christmas-present/detail/city-rgb.png"><img loading="lazy" width="1120" height="1312" src="/public/christmas-present/detail/city-rgb.png" alt="城市贴图与红绿蓝三个通道"></a><figcaption>左上是 <code>city.png</code>，共 47,093 字节。屋顶读取 R 通道的雪，墙面读取 G 通道的砖，路面读取 B 通道的沥青。</figcaption></figure>

### 鹿毛贴图压缩
{: #texture}

开发时保留原始 PNG。打包时，只把不透明的彩色贴图转成 JPEG，质量设为 92，色度采样用 4:4:4。像素尺寸和色度采样分辨率保持不变，压缩仍有损。

<figure class="compact"><a class="zoom" href="/public/christmas-present/texture.png"><img loading="lazy" width="1050" height="822" src="/public/christmas-present/texture.png" alt="鹿毛 PNG 和 JPEG 的同一处局部"></a><div class="compare" hidden><div class="labels"><span><b>PNG</b>306,465 字节</span><span><b>JPEG</b>119,731 字节</span></div><div class="detail"><img src="/public/christmas-present/texture-original.png" alt="鹿毛 PNG 原图局部" width="96" height="96"><img src="/public/christmas-present/texture-jpeg.png" alt="鹿毛 JPEG 压缩后同一局部" width="96" height="96"></div><input type="range" aria-label="调整原图与压缩图的分界线" value="50" min="0" max="100"><p>左右拖动滑块，比较同一根毛的边缘。</p></div><figcaption>同一张 512 × 512 的鹿毛贴图，从 306,465 字节降到 119,731 字节，减少 60.9%。</figcaption></figure>

<figure class="compact"><a class="zoom" href="/public/christmas-present/detail/caribou-compare.png"><img loading="lazy" width="1120" height="1466" src="/public/christmas-present/detail/caribou-compare.png" alt="同一机位下驯鹿毛色贴图的压缩对照"></a><figcaption>同一机位、光照和姿势下的 Blender 离线渲染。只替换底色贴图，未叠加游戏里的毛皮薄壳。</figcaption></figure>

### 模型与发行包体积
{: #zip}

先替换模型内的贴图，再用 gzip 无损压缩模型。鹿毛已经计入第一行，第二行从换好贴图后的模型大小算起。

| 处理步骤 | 处理前（字节） | 处理后（字节） |
| :--- | ---: | ---: |
| 7 张贴图转 JPEG | 1,390,849 | 352,025 |
| 3 个模型用 gzip 压缩 | 6,115,620 | 3,028,212 |

封面、天空和脸部贴图原来就是 JPEG。我把它们转成 AVIF，只采用体积更小的结果。加上程序、声音等文件，最终发行的 ZIP 共 5,076,284 字节。

### 固定机位与性能复测
{: #test}

我在 `test/views.mjs` 里保存了 36 个机位。每次调整画面后，用相同的位置、视角和分辨率重新截图，就能对照广告屏边缘和远处的窗格。

<figure class=""><a class="zoom" href="/public/christmas-present/city/times.jpg"><img loading="lazy" width="1280" height="720" src="/public/christmas-present/city/times.jpg" alt="时代广场固定机位"></a><figcaption>时代广场的 <code>times</code> 机位。起始高度 95 米，朝正北，向下俯视 3°。</figcaption></figure>

每个机位先预热一帧，再连续画 12 帧。每帧读回一个像素，等显卡完成绘制。测得的时间包含读回开销。

这次用 Apple M5 在 1280 × 720 分辨率下复测了 16 个机位。时代广场同一版本的两轮平均耗时分别为 11.95 和 7.80 毫秒／帧。两次画面完全相同，耗时仍有波动，不能据此判断优化效果。

完整流程另用自动驾驶脚本测试。脚本模拟飞行、躲避导弹和投礼，重复跑完一局，检查任务能否完成。

[试玩《平安夜行动》](https://johnnywu.itch.io/christmas-present)　·　[回到开头](#top)
