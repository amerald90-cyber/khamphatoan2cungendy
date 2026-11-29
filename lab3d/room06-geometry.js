/* =========================================================================
   PHÒNG 06: BẢO TÀNG HÌNH HỌC 3D & KHÁM PHÁ HÌNH KHỐI ĐA PHƯƠNG THỨC
   - Chế độ 1 (Lớp 1): Khám phá Đồ vật thực tế -> Biến thành hình khối 3D
     (Chiếc loa, Bể cá, Hộp đồ chơi, Hộp bánh, Hộp quà, Xúc xắc, Rubik, Khối gỗ)
   - Chế độ 2 (Lớp 2, 3, 5): Khối Lập Phương & Hộp Chữ Nhật chuyên sâu
     * Khai triển 3D (Net Unfolding & Folding animation) cho CẢ 2 khối!
     * Trực quan hóa Mặt (6 mặt) - Cạnh (4+4+4=12 cạnh) - Đỉnh (4+4=8 đỉnh)
     * Trình chiếu tự động lần lượt (Mặt -> Cạnh -> Đỉnh)
   - Chủ đề màu sắc (Themes): Mây Xanh, Kẹo Bông, Bạc Hà, Nắng Cam, Cầu Vồng
   - Đầy đủ 9 hình học 2D/3D kinh điển & Đố vui nhận diện thực tế
   ========================================================================= */
import { THREE } from './lab-engine.js';

// Danh mục hình khối cơ bản
const SHAPES_INFO = {
  cube: { vi: 'Khối lập phương', en: 'Cube', faces: 6, edges: 12, verts: 8, realVi: 'Khối Rubik, viên xúc xắc, hộp quà', realEn: "Rubik's cube, dice, gift box", hasNet: true },
  cuboid: { vi: 'Khối hộp chữ nhật', en: 'Cuboid', faces: 6, edges: 12, verts: 8, realVi: 'Chiếc loa, bể cá mini, hộp đồ chơi, quyển sách', realEn: 'Speaker, aquarium, toy box, book', hasNet: true },
  sphere: { vi: 'Khối cầu', en: 'Sphere', faces: 1, edges: 0, verts: 0, realVi: 'Quả bóng đá, viên bi ve, quả địa cầu', realEn: 'Soccer ball, marble, globe', hasNet: false },
  cylinder: { vi: 'Khối trụ', en: 'Cylinder', faces: 3, edges: 2, verts: 0, realVi: 'Lon sữa đặc, chiếc trống, cốc nước', realEn: 'Tin can, drum, glass cup', hasNet: false },
  cone: { vi: 'Khối nón', en: 'Cone', faces: 2, edges: 1, verts: 1, realVi: 'Nón lá Việt Nam, mũ sinh nhật, ốc quế', realEn: 'Conical hat, party hat, ice cream cone', hasNet: false },
  square: { vi: 'Hình vuông (2D)', en: 'Square (2D)', faces: 1, edges: 4, verts: 4, realVi: 'Viên gạch lát nền, khung ảnh vuông', realEn: 'Floor tile, square frame', hasNet: false },
  rectangle: { vi: 'Hình chữ nhật (2D)', en: 'Rectangle (2D)', faces: 1, edges: 4, verts: 4, realVi: 'Bảng lớp học, cánh cửa, tờ giấy A4', realEn: 'Blackboard, door, A4 paper', hasNet: false },
  triangle: { vi: 'Hình tam giác (2D)', en: 'Triangle (2D)', faces: 1, edges: 3, verts: 3, realVi: 'Thước ê-ke, biển báo giao thông tam giác', realEn: 'Set square, warning traffic sign', hasNet: false },
  circle: { vi: 'Hình tròn (2D)', en: 'Circle (2D)', faces: 1, edges: 1, verts: 0, realVi: 'Đĩa CD, miệng bát ăn cơm, bánh xe', realEn: 'CD disk, bowl rim, wheel', hasNet: false }
};

// Đồ vật thực tế phục vụ Chế độ Lớp 1 (Đồ vật -> Hình khối)
const REAL_OBJECTS = {
  // Khối hộp chữ nhật
  speaker: {
    id: 'speaker', category: 'cuboid',
    nameVi: 'Chiếc loa thùng', nameEn: 'Speaker box',
    icon: '🔊', targetShape: 'cuboid',
    promptVi: 'Chiếc loa thùng này có dạng hình gì? Bấm "Biến thành khối" để xem nhé!',
    promptEn: 'What shape is this speaker? Click "Transform to solid" to discover!',
    solVi: '🎉 Chiếc loa thùng có dạng Khối hộp chữ nhật (gồm 6 mặt, 12 cạnh và 8 đỉnh)!',
    solEn: '🎉 The speaker has a Cuboid shape (6 faces, 12 edges and 8 vertices)!'
  },
  aquarium: {
    id: 'aquarium', category: 'cuboid',
    nameVi: 'Bể cá cảnh', nameEn: 'Fish aquarium',
    icon: '🐠', targetShape: 'cuboid',
    promptVi: 'Bể cá kính này có dạng hình gì? Bấm "Biến thành khối" để khám phá!',
    promptEn: 'What shape is this glass aquarium? Click "Transform to solid" to see!',
    solVi: '🎉 Bể cá cảnh có dạng Khối hộp chữ nhật (gồm 6 mặt hình chữ nhật)!',
    solEn: '🎉 The aquarium is a Cuboid (6 rectangular faces)!'
  },
  toybox: {
    id: 'toybox', category: 'cuboid',
    nameVi: 'Hộp đồ chơi', nameEn: 'Toy box',
    icon: '🧸', targetShape: 'cuboid',
    promptVi: 'Hộp đựng đồ chơi này có dạng hình gì? Hãy biến hình cùng Endy!',
    promptEn: 'What shape is this toy box? Transform with Endy to see!',
    solVi: '🎉 Hộp đồ chơi có dạng Khối hộp chữ nhật!',
    solEn: '🎉 The toy box has a Cuboid shape!'
  },
  cookiebox: {
    id: 'cookiebox', category: 'cuboid',
    nameVi: 'Hộp bánh quy', nameEn: 'Cookie tin',
    icon: '🍪', targetShape: 'cuboid',
    promptVi: 'Hộp bánh quy này có dạng hình khối nào bé ơi?',
    promptEn: 'What 3D shape is this cookie box, kids?',
    solVi: '🎉 Hộp bánh quy có dạng Khối hộp chữ nhật!',
    solEn: '🎉 The cookie tin has a Cuboid shape!'
  },
  // Khối lập phương
  gift: {
    id: 'gift', category: 'cube',
    nameVi: 'Hộp quà nơ vàng', nameEn: 'Gift box',
    icon: '🎁', targetShape: 'cube',
    promptVi: 'Hộp quà sinh nhật này có dạng hình gì? Bấm "Biến thành khối" nhé!',
    promptEn: 'What shape is this gift box? Click "Transform to solid"!',
    solVi: '🎉 Hộp quà có dạng Khối lập phương (gồm 6 mặt vuông bằng nhau)!',
    solEn: '🎉 The gift box is a Cube (6 identical square faces)!'
  },
  dice: {
    id: 'dice', category: 'cube',
    nameVi: 'Viên xúc xắc', nameEn: 'Dice',
    icon: '🎲', targetShape: 'cube',
    promptVi: 'Viên xúc xắc này có các mặt hình gì? Dạng khối nào?',
    promptEn: 'What 3D solid is this dice?',
    solVi: '🎉 Viên xúc xắc có dạng Khối lập phương (mỗi mặt là một hình vuông)!',
    solEn: '🎉 The dice is a Cube with square faces and dots!'
  },
  rubik: {
    id: 'rubik', category: 'cube',
    nameVi: 'Khối Rubik 3x3', nameEn: "Rubik's cube",
    icon: '🧩', targetShape: 'cube',
    promptVi: 'Đồ chơi Rubik 6 màu quen thuộc có dạng hình khối gì nhỉ?',
    promptEn: 'What 3D solid is the 6-color Rubik?',
    solVi: '🎉 Khối Rubik có dạng Khối lập phương (gồm 6 mặt vuông, 12 cạnh, 8 đỉnh)!',
    solEn: "🎉 Rubik's cube is a Cube (6 square faces, 12 edges, 8 vertices)!"
  },
  wood: {
    id: 'wood', category: 'cube',
    nameVi: 'Khối gỗ đồ chơi', nameEn: 'Alphabet wooden block',
    icon: '🪵', targetShape: 'cube',
    promptVi: 'Khối gỗ in chữ cái đồ chơi có dạng hình gì?',
    promptEn: 'What shape is this alphabet wooden toy block?',
    solVi: '🎉 Khối gỗ có dạng Khối lập phương!',
    solEn: '🎉 The wooden block has a Cube shape!'
  }
};

// Bảng màu chủ đề (Themes)
const THEMES = {
  mint: { nameVi: 'Bạc Hà', nameEn: 'Fresh Mint', bg: 0xd1fae5, fog: 0xd1fae5, ped: 0xa7f3d0, accent: '#059669' },
  sky: { nameVi: 'Mây Xanh', nameEn: 'Sky Blue', bg: 0xe0f2fe, fog: 0xe0f2fe, ped: 0xbae6fd, accent: '#0284c7' },
  candy: { nameVi: 'Kẹo Bông', nameEn: 'Pink Candy', bg: 0xfce7f3, fog: 0xfce7f3, ped: 0xfbcfe8, accent: '#db2777' },
  orange: { nameVi: 'Nắng Cam', nameEn: 'Warm Orange', bg: 0xffedd5, fog: 0xffedd5, ped: 0xfed7aa, accent: '#ea580c' },
  museum: { nameVi: 'Bảo Tàng', nameEn: 'Science Dark', bg: 0x0f172a, fog: 0x0f172a, ped: 0x334155, accent: '#38bdf8' }
};

export const Room06Geometry = {
  id: 'room06',
  mount(engine, ctx) {
    engine.setCameraPreset([4.2, 4.4, 6.8], [0, 1.2, 0]);

    const state = {
      // 'net': Lớp 2-3 Khám phá Mặt-Cạnh-Đỉnh & Khai triển 3D | 'object': Lớp 1 Đồ vật biến thành khối | 'all_shapes': Bảo tàng 9 hình
      subMode: 'net',
      shape: 'cuboid', // 'cube' | 'cuboid' | 'sphere' ...
      unfold: 0.0, // 0 = 3D solid, 1 = 2D flat cross net
      highlightTarget: null, // 'faces' | 'edges' | 'vertices' | null
      wireframe: false,
      autoSpin: true,
      selectedObjectId: 'speaker',
      morphProgress: 0.0, // 0 = đồ vật thực tế, 1 = khối hình học
      currentTheme: 'sky',
      tourActive: false,
      tourStep: 0,
      challenge: null,
      challengeMsg: ''
    };

    let displayGroup = null;
    let netHinges = null;
    let edgeLinesGroup = null;
    let vertexSpheresGroup = null;
    let morphObjectGroup = null;
    let morphGhostGroup = null;
    let tourTimer = null;

    // Áp dụng Theme màu sắc cho 3D Canvas
    const applyTheme = (thKey) => {
      const th = THEMES[thKey] || THEMES.sky;
      state.currentTheme = thKey;
      if (engine.scene) {
        engine.scene.background = new THREE.Color(th.bg);
        if (engine.scene.fog) engine.scene.fog.color = new THREE.Color(th.fog);
      }
    };

    // Tạo mặt phẳng sàn bảo tàng
    const buildPedestal = () => {
      const th = THEMES[state.currentTheme] || THEMES.sky;
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(3.6, 4.0, 0.35, 40),
        new THREE.MeshStandardMaterial({ color: th.ped, roughness: 0.4, metalness: 0.15 })
      );
      ped.position.y = 0.17;
      ped.receiveShadow = true;
      engine.roomGroup.add(ped);

      // Vòng tròn hào quang trang trí
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(3.7, 3.85, 40),
        new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.36;
      engine.roomGroup.add(ring);
    };

    // =========================================================================
    // 1. MÔ HÌNH KHAI TRIỂN 3D (NET UNWRAPPING) CHO CẢ LẬP PHƯƠNG & HỘP CHỮ NHẬT
    // =========================================================================
    const buildHingedNet = (type, isWf) => {
      const root = new THREE.Group();
      root.position.y = 0.42;

      // Màu sắc 6 mặt trực quan (Dễ phân biệt mặt đáy, mặt bên, mặt trên)
      const colors = [
        0x10b981, // Đáy (Xanh lục ngọc)
        0x0284c7, // Mặt trước (Xanh lam đậm)
        0x38bdf8, // Mặt sau (Xanh da trời)
        0xf59e0b, // Mặt trên / Nắp (Vàng cam)
        0xec4899, // Mặt trái (Hồng sen)
        0x8b5cf6  // Mặt phải (Tím lavender)
      ];

      const mkMat = (col) => new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.28,
        metalness: 0.15,
        wireframe: isWf,
        side: THREE.DoubleSide
      });

      let L = 2.0, W = 2.0, H = 2.0; // Cube mặc định
      if (type === 'cuboid') {
        L = 2.8; // Chiều dài X
        W = 1.9; // Chiều rộng Z
        H = 1.4; // Chiều cao Y
      }

      const T = 0.06; // Độ dày tấm mặt phẳng

      // 1. Mặt đáy (Base) ở giữa
      const fBase = new THREE.Mesh(new THREE.BoxGeometry(L, T, W), mkMat(colors[0]));
      fBase.castShadow = true; fBase.receiveShadow = true;
      root.add(fBase);

      // 2. Mặt trước (Front) hinged tại +Z = W/2
      const hFront = new THREE.Group();
      hFront.position.set(0, 0, W / 2);
      const fFront = new THREE.Mesh(new THREE.BoxGeometry(L, T, H), mkMat(colors[1]));
      fFront.position.set(0, 0, H / 2);
      fFront.castShadow = true;
      hFront.add(fFront);
      root.add(hFront);

      // 3. Mặt sau (Back) hinged tại -Z = -W/2
      const hBack = new THREE.Group();
      hBack.position.set(0, 0, -W / 2);
      const fBack = new THREE.Mesh(new THREE.BoxGeometry(L, T, H), mkMat(colors[2]));
      fBack.position.set(0, 0, -H / 2);
      fBack.castShadow = true;
      hBack.add(fBack);
      root.add(hBack);

      // 4. Mặt trên (Top lid) gắn nối tiếp vào mép ngoài của Mặt sau (Back)
      const hTop = new THREE.Group();
      hTop.position.set(0, 0, -H);
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(L, T, W), mkMat(colors[3]));
      fTop.position.set(0, 0, -W / 2);
      fTop.castShadow = true;
      hTop.add(fTop);
      hBack.add(hTop);

      // 5. Mặt bên trái (Left) hinged tại -X = -L/2
      const hLeft = new THREE.Group();
      hLeft.position.set(-L / 2, 0, 0);
      const fLeft = new THREE.Mesh(new THREE.BoxGeometry(H, T, W), mkMat(colors[4]));
      fLeft.position.set(-H / 2, 0, 0);
      fLeft.castShadow = true;
      hLeft.add(fLeft);
      root.add(hLeft);

      // 6. Mặt bên phải (Right) hinged tại +X = L/2
      const hRight = new THREE.Group();
      hRight.position.set(L / 2, 0, 0);
      const fRight = new THREE.Mesh(new THREE.BoxGeometry(H, T, W), mkMat(colors[5]));
      fRight.position.set(H / 2, 0, 0);
      fRight.castShadow = true;
      hRight.add(fRight);
      root.add(hRight);

      netHinges = { hFront, hBack, hTop, hLeft, hRight, L, W, H };
      applyUnfoldRotations(state.unfold);
      return root;
    };

    const applyUnfoldRotations = (u) => {
      if (!netHinges) return;
      const ang = (1.0 - u) * (Math.PI / 2);
      netHinges.hFront.rotation.x = -ang;
      netHinges.hBack.rotation.x = ang;
      netHinges.hTop.rotation.x = ang;
      netHinges.hLeft.rotation.z = -ang;
      netHinges.hRight.rotation.z = ang;
    };

    // =========================================================================
    // 2. TRỰC QUAN HÓA CẠNH (12 CẠNH) & ĐỈNH (8 ĐỈNH) BẰNG ĐỒ HỌA PHÁT SÁNG
    // =========================================================================
    const buildEdgesAndVertices = (L, H, W) => {
      edgeLinesGroup = new THREE.Group();
      vertexSpheresGroup = new THREE.Group();
      edgeLinesGroup.position.y = 0.42;
      vertexSpheresGroup.position.y = 0.42;

      const rCyl = 0.045; // Bán kính ống cạnh
      const rSph = 0.11;  // Bán kính quả cầu đỉnh

      // Màu sắc theo đúng sư phạm: 4 trên (Cyan), 4 dưới (Cam), 4 nối đứng (Tím)
      const matTopEdge = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.6, roughness: 0.2 });
      const matBottomEdge = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.6, roughness: 0.2 });
      const matSideEdge = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.6, roughness: 0.2 });

      const mkCyl = (len, mat, rotX, rotZ, pos) => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(rCyl, rCyl, len, 16), mat);
        if (rotX) c.rotation.x = rotX;
        if (rotZ) c.rotation.z = rotZ;
        c.position.set(pos[0], pos[1], pos[2]);
        edgeLinesGroup.add(c);
      };

      const x2 = L / 2, y2 = H, z2 = W / 2;

      // 4 Cạnh đáy dưới (Bottom: Y = 0)
      mkCyl(L, matBottomEdge, 0, Math.PI / 2, [0, 0, z2]);
      mkCyl(L, matBottomEdge, 0, Math.PI / 2, [0, 0, -z2]);
      mkCyl(W, matBottomEdge, Math.PI / 2, 0, [-x2, 0, 0]);
      mkCyl(W, matBottomEdge, Math.PI / 2, 0, [x2, 0, 0]);

      // 4 Cạnh đáy trên (Top: Y = H)
      mkCyl(L, matTopEdge, 0, Math.PI / 2, [0, y2, z2]);
      mkCyl(L, matTopEdge, 0, Math.PI / 2, [0, y2, -z2]);
      mkCyl(W, matTopEdge, Math.PI / 2, 0, [-x2, y2, 0]);
      mkCyl(W, matTopEdge, Math.PI / 2, 0, [x2, y2, 0]);

      // 4 Cạnh bên nối đứng (Vertical side: Y = H/2)
      mkCyl(H, matSideEdge, 0, 0, [-x2, y2 / 2, z2]);
      mkCyl(H, matSideEdge, 0, 0, [x2, y2 / 2, z2]);
      mkCyl(H, matSideEdge, 0, 0, [-x2, y2 / 2, -z2]);
      mkCyl(H, matSideEdge, 0, 0, [x2, y2 / 2, -z2]);

      // 8 Đỉnh phát sáng (4 Trên màu Đỏ Hồng, 4 Dưới màu Vàng Gold)
      const matTopVert = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.8, roughness: 0.2 });
      const matBottomVert = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.8, roughness: 0.2 });

      const mkSph = (pos, mat) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(rSph, 20, 20), mat);
        s.position.set(pos[0], pos[1], pos[2]);
        vertexSpheresGroup.add(s);
      };

      // 4 đỉnh dưới
      mkSph([-x2, 0, z2], matBottomVert);
      mkSph([x2, 0, z2], matBottomVert);
      mkSph([-x2, 0, -z2], matBottomVert);
      mkSph([x2, 0, -z2], matBottomVert);

      // 4 đỉnh trên
      mkSph([-x2, y2, z2], matTopVert);
      mkSph([x2, y2, z2], matTopVert);
      mkSph([-x2, y2, -z2], matTopVert);
      mkSph([x2, y2, -z2], matTopVert);

      edgeLinesGroup.visible = (state.highlightTarget === 'edges');
      vertexSpheresGroup.visible = (state.highlightTarget === 'vertices');

      displayGroup.add(edgeLinesGroup);
      displayGroup.add(vertexSpheresGroup);
    };

    // =========================================================================
    // 3. TẠO CÁC MÔ HÌNH ĐỒ VẬT THỰC TẾ CHI TIẾT 3D (CHẾ ĐỘ LỚP 1)
    // =========================================================================
    const buildRealistic3DObject = (objId) => {
      const g = new THREE.Group();
      g.position.y = 1.4;

      if (objId === 'speaker') {
        // --- CHIẾC LOA THÙNG (HỘP CHỮ NHẬT) ---
        const W = 2.0, H = 3.2, D = 1.8;
        // Thùng loa vân gỗ hổ phách
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(W, H, D),
          new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.1 })
        );
        body.castShadow = true;
        g.add(body);

        // Mặt loa màu than chì
        const baffle = new THREE.Mesh(
          new THREE.BoxGeometry(W * 0.9, H * 0.92, 0.08),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
        );
        baffle.position.z = D / 2 + 0.04;
        g.add(baffle);

        // Màng loa trầm lớn (Woofer) ở dưới
        const wCone = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.42, 0.12, 32),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
        );
        wCone.rotation.x = Math.PI / 2;
        wCone.position.set(0, -0.5, D / 2 + 0.08);
        g.add(wCone);

        const wCap = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.2 })
        );
        wCap.position.set(0, -0.5, D / 2 + 0.14);
        g.add(wCap);

        // Màng loa trung nhỏ (Tweeter) ở trên
        const tCone = new THREE.Mesh(
          new THREE.CylinderGeometry(0.38, 0.28, 0.1, 32),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
        );
        tCone.rotation.x = Math.PI / 2;
        tCone.position.set(0, 0.65, D / 2 + 0.08);
        g.add(tCone);

        const tCap = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2 })
        );
        tCap.position.set(0, 0.65, D / 2 + 0.14);
        g.add(tCap);

      } else if (objId === 'aquarium') {
        // --- BỂ CÁ CẢNH MINI (HỘP CHỮ NHẬT) ---
        const W = 3.0, H = 1.9, D = 1.6;
        // Kính trong suốt
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(W, H, D),
          new THREE.MeshPhysicalMaterial({
            color: 0xe0f2fe,
            transparent: true,
            opacity: 0.35,
            roughness: 0.05,
            transmission: 0.9,
            thickness: 0.5
          })
        );
        g.add(glass);

        // Khối nước xanh trong bể
        const water = new THREE.Mesh(
          new THREE.BoxGeometry(W * 0.94, H * 0.85, D * 0.94),
          new THREE.MeshStandardMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.45, roughness: 0.1 })
        );
        water.position.y = -H * 0.05;
        g.add(water);

        // Cát đáy bể
        const sand = new THREE.Mesh(
          new THREE.BoxGeometry(W * 0.94, 0.16, D * 0.94),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.8 })
        );
        sand.position.y = -H / 2 + 0.08;
        g.add(sand);

        // Chú cá vàng 3D bơi lội
        const fish = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.5, 16),
          new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 })
        );
        fish.rotation.z = Math.PI / 2;
        fish.position.set(0.1, 0.05, 0);
        g.add(fish);

        // Khung viền nẹp đen
        const rim = new THREE.Mesh(
          new THREE.BoxGeometry(W + 0.05, 0.1, D + 0.05),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
        );
        rim.position.y = H / 2;
        g.add(rim);

      } else if (objId === 'gift') {
        // --- HỘP QUÀ SINH NHẬT NƠ VÀNG (LẬP PHƯƠNG) ---
        const S = 2.2;
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(S, S, S),
          new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.25 })
        );
        box.castShadow = true;
        g.add(box);

        // Ruy băng vàng bao quanh X
        const ribX = new THREE.Mesh(
          new THREE.BoxGeometry(S + 0.04, S + 0.04, 0.38),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.4, roughness: 0.3 })
        );
        g.add(ribX);

        // Ruy băng vàng bao quanh Z
        const ribZ = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, S + 0.04, S + 0.04),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.4, roughness: 0.3 })
        );
        g.add(ribZ);

        // Nơ 3D trên đỉnh
        const bow1 = new THREE.Mesh(
          new THREE.TorusGeometry(0.32, 0.08, 16, 32),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.5, roughness: 0.2 })
        );
        bow1.rotation.y = Math.PI / 4;
        bow1.position.y = S / 2 + 0.24;
        g.add(bow1);

      } else if (objId === 'dice') {
        // --- VIÊN XÚC XẮC 6 MẶT (LẬP PHƯƠNG) ---
        const S = 2.1;
        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(S, S, S),
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 })
        );
        cube.castShadow = true;
        g.add(cube);

        // Chấm đỏ lớn ở giữa mặt trên (Mặt 1 chấm)
        const dot1 = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 0.06, 24),
          new THREE.MeshStandardMaterial({ color: 0xdc2626 })
        );
        dot1.position.set(0, S / 2 + 0.03, 0);
        g.add(dot1);

        // Chấm đen ở mặt trước (Mặt 2 chấm)
        [-0.45, 0.45].forEach((offset) => {
          const d = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20),
            new THREE.MeshStandardMaterial({ color: 0x0f172a })
          );
          d.rotation.x = Math.PI / 2;
          d.position.set(offset, offset, S / 2 + 0.03);
          g.add(d);
        });

      } else if (objId === 'rubik') {
        // --- KHỐI RUBIK 3X3 (LẬP PHƯƠNG) ---
        const S = 2.1;
        const core = new THREE.Mesh(
          new THREE.BoxGeometry(S, S, S),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
        );
        g.add(core);

        const subColors = [0xffffff, 0xfacc15, 0xdc2626, 0xf97316, 0x16a34a, 0x2563eb];
        const step = S / 3;
        // Miếng dán màu 6 mặt
        [-1, 0, 1].forEach(ix => {
          [-1, 0, 1].forEach(iy => {
            const sticker = new THREE.Mesh(
              new THREE.PlaneGeometry(step * 0.86, step * 0.86),
              new THREE.MeshStandardMaterial({ color: subColors[Math.abs(ix + iy * 2) % 6], roughness: 0.2 })
            );
            sticker.position.set(ix * step, iy * step, S / 2 + 0.02);
            g.add(sticker);
          });
        });

      } else if (objId === 'toybox') {
        // --- HỘP ĐỒ CHƠI (HỘP CHỮ NHẬT) ---
        const W = 2.8, H = 1.8, D = 1.9;
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(W, H, D),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 })
        );
        box.castShadow = true;
        g.add(box);

        const lid = new THREE.Mesh(
          new THREE.BoxGeometry(W + 0.1, 0.2, D + 0.1),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25 })
        );
        lid.position.y = H / 2 + 0.1;
        g.add(lid);

      } else if (objId === 'cookiebox') {
        // --- HỘP BÁNH QUY (HỘP CHỮ NHẬT) ---
        const W = 2.7, H = 1.5, D = 1.8;
        const tin = new THREE.Mesh(
          new THREE.BoxGeometry(W, H, D),
          new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.6, roughness: 0.3 })
        );
        tin.castShadow = true;
        g.add(tin);

        const goldRim = new THREE.Mesh(
          new THREE.BoxGeometry(W + 0.06, 0.1, D + 0.06),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.2 })
        );
        goldRim.position.y = H / 2;
        g.add(goldRim);

      } else {
        // --- KHỐI GỖ CHỮ CÁI (LẬP PHƯƠNG) ---
        const S = 2.1;
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(S, S, S),
          new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 })
        );
        block.castShadow = true;
        g.add(block);
      }

      return g;
    };

    // Tạo khối hình học bao bọc (Ghost mesh) cho hiệu ứng biến hình
    const buildGhostGeometricSolid = (targetShape) => {
      const g = new THREE.Group();
      g.position.y = 1.4;

      let geom;
      if (targetShape === 'cube') {
        geom = new THREE.BoxGeometry(2.2, 2.2, 2.2);
      } else {
        geom = new THREE.BoxGeometry(2.9, 1.9, 1.7);
      }

      // Khối bán trong suốt lung linh
      const ghost = new THREE.Mesh(
        geom,
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.45,
          roughness: 0.15,
          emissive: 0x0284c7,
          emissiveIntensity: 0.4
        })
      );
      g.add(ghost);

      // Khung xương vàng óng bao quanh
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geom),
        new THREE.LineBasicMaterial({ color: 0xfacc15, linewidth: 2 })
      );
      g.add(edges);

      return g;
    };

    // =========================================================================
    // 4. TÁI TẠO TOÀN BỘ PHÒNG THÍ NGHIỆM 3D (REBUILD 3D)
    // =========================================================================
    const rebuild3D = () => {
      engine.clearRoom();
      netHinges = null;
      edgeLinesGroup = null;
      vertexSpheresGroup = null;
      morphObjectGroup = null;
      morphGhostGroup = null;

      applyTheme(state.currentTheme);
      buildPedestal();

      displayGroup = new THREE.Group();
      engine.roomGroup.add(displayGroup);

      if (state.subMode === 'object') {
        // Chế độ Lớp 1: Đồ vật thực tế -> Biến thành khối hình học
        const objInfo = REAL_OBJECTS[state.selectedObjectId] || REAL_OBJECTS.speaker;
        morphObjectGroup = buildRealistic3DObject(objInfo.id);
        morphGhostGroup = buildGhostGeometricSolid(objInfo.targetShape);

        // Điều chỉnh độ trong suốt theo morphProgress
        applyMorph(state.morphProgress);

        displayGroup.add(morphObjectGroup);
        displayGroup.add(morphGhostGroup);

      } else if (state.subMode === 'net') {
        // Chế độ Lớp 2, 3: Khai triển 3D & Khảo sát Mặt - Cạnh - Đỉnh
        const netRoot = buildHingedNet(state.shape, state.wireframe);
        displayGroup.add(netRoot);

        let L = 2.0, W = 2.0, H = 2.0;
        if (state.shape === 'cuboid') { L = 2.8; W = 1.9; H = 1.4; }
        buildEdgesAndVertices(L, H, W);

      } else {
        // Chế độ 9 Hình học kinh điển
        const mat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25, metalness: 0.2, wireframe: state.wireframe });
        let mesh = null;

        if (state.shape === 'cube') {
          displayGroup.add(buildHingedNet('cube', state.wireframe));
        } else if (state.shape === 'cuboid') {
          displayGroup.add(buildHingedNet('cuboid', state.wireframe));
        } else if (state.shape === 'sphere') {
          mesh = new THREE.Mesh(new THREE.SphereGeometry(1.45, 32, 24), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.22, metalness: 0.2, wireframe: state.wireframe }));
          mesh.position.y = 1.9;
        } else if (state.shape === 'cylinder') {
          mesh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.4, 32), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.25, wireframe: state.wireframe }));
          mesh.position.y = 1.7;
        } else if (state.shape === 'cone') {
          mesh = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.5, 32), new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.28, wireframe: state.wireframe }));
          mesh.position.y = 1.75;
        } else if (state.shape === 'square') {
          mesh = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.14), mat);
          mesh.position.y = 1.8;
        } else if (state.shape === 'rectangle') {
          mesh = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.9, 0.14), mat);
          mesh.position.y = 1.65;
        } else if (state.shape === 'triangle') {
          const triShape = new THREE.Shape();
          triShape.moveTo(0, 1.5); triShape.lineTo(-1.5, -1.0); triShape.lineTo(1.5, -1.0); triShape.closePath();
          mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(triShape, { depth: 0.16, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, wireframe: state.wireframe }));
          mesh.position.set(0, 1.6, -0.08);
        } else if (state.shape === 'circle') {
          mesh = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.14, 40), new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.3, wireframe: state.wireframe }));
          mesh.rotation.x = Math.PI / 2;
          mesh.position.y = 1.9;
        }

        if (mesh) {
          mesh.castShadow = true; mesh.receiveShadow = true;
          displayGroup.add(mesh);
        }
      }

      engine.onUpdate((dt) => {
        if (state.autoSpin && displayGroup && state.unfold === 0) {
          displayGroup.rotation.y += dt * 0.45;
        }
      });

      updateUI();
    };

    const applyMorph = (p) => {
      state.morphProgress = p;
      if (morphObjectGroup) {
        morphObjectGroup.traverse((c) => {
          if (c.isMesh && c.material) {
            c.material.transparent = true;
            c.material.opacity = Math.max(0.08, 1.0 - p * 0.88);
          }
        });
      }
      if (morphGhostGroup) {
        morphGhostGroup.traverse((c) => {
          if (c.isMesh && c.material) {
            c.material.opacity = Math.min(0.85, p * 0.85);
            c.visible = (p > 0.02);
          }
          if (c.isLineSegments) {
            c.visible = (p > 0.05);
          }
        });
      }
    };

    // Hoạt họa chuyển động biến đổi mượt mà (Animate Morph)
    const animateMorphTo = (targetVal, duration = 800) => {
      const startVal = state.morphProgress;
      const startTime = performance.now();
      const step = (now) => {
        const elapsed = now - startTime;
        const prog = Math.min(1.0, elapsed / duration);
        const cur = startVal + (targetVal - startVal) * (prog * (2 - prog)); // Ease out
        applyMorph(cur);
        const sl = document.getElementById('r6-morph-slider');
        if (sl) sl.value = Math.round(cur * 100);
        const percEl = document.getElementById('r6-morph-perc');
        if (percEl) percEl.innerText = `${Math.round(cur * 100)}%`;

        if (prog < 1.0) {
          requestAnimationFrame(step);
        } else {
          updateUI();
          if (targetVal === 1.0) {
            ctx.playTone(720);
            const isEn = ctx.getLang() === 'en';
            const curObj = REAL_OBJECTS[state.selectedObjectId] || REAL_OBJECTS.speaker;
            ctx.speak(isEn ? curObj.solEn : curObj.solVi);
          }
        }
      };
      requestAnimationFrame(step);
    };

    // Hoạt họa trải phẳng / gấp lại (Animate Unfold)
    const animateUnfoldTo = (targetVal, duration = 900) => {
      const startVal = state.unfold;
      const startTime = performance.now();
      const step = (now) => {
        const elapsed = now - startTime;
        const prog = Math.min(1.0, elapsed / duration);
        const cur = startVal + (targetVal - startVal) * (prog * (2 - prog));
        state.unfold = cur;
        applyUnfoldRotations(cur);

        const sl = document.getElementById('r6-net-slider');
        if (sl) sl.value = Math.round(cur * 100);
        const percEl = document.getElementById('r6-unfold-perc');
        if (percEl) percEl.innerText = `${Math.round(cur * 100)}%`;

        if (prog < 1.0) {
          requestAnimationFrame(step);
        } else {
          updateUI();
        }
      };
      requestAnimationFrame(step);
    };

    // Trình chiếu tự động lần lượt (Mặt -> Cạnh -> Đỉnh)
    const startSequentialTour = () => {
      if (tourTimer) clearTimeout(tourTimer);
      state.tourActive = true;
      state.tourStep = 1;
      state.highlightTarget = 'faces';
      rebuild3D();
      ctx.speak(ctx.getLang() === 'en' ? 'First: 6 faces of the 3D solid!' : 'Bước 1: Khối hình gồm có 6 mặt!');

      tourTimer = setTimeout(() => {
        state.tourStep = 2;
        state.highlightTarget = 'edges';
        rebuild3D();
        ctx.speak(ctx.getLang() === 'en' ? 'Second: 12 edges: 4 top, 4 bottom, and 4 vertical!' : 'Bước 2: Gồm 12 cạnh: 4 cạnh trên, 4 cạnh dưới và 4 cạnh nối đứng!');

        tourTimer = setTimeout(() => {
          state.tourStep = 3;
          state.highlightTarget = 'vertices';
          rebuild3D();
          ctx.speak(ctx.getLang() === 'en' ? 'Third: 8 vertices: 4 top corners and 4 bottom corners!' : 'Bước 3: Gồm 8 đỉnh: 4 đỉnh ở trên và 4 đỉnh ở dưới!');

          tourTimer = setTimeout(() => {
            state.tourActive = false;
            state.highlightTarget = null;
            rebuild3D();
            ctx.speak(ctx.getLang() === 'en' ? 'Great job! You mastered the 3D solid!' : 'Xuất sắc! Em đã nắm vững cấu tạo của khối hình!');
          }, 3500);
        }, 3500);
      }, 3500);
    };

    // =========================================================================
    // 5. CẬP NHẬT GIAO DIỆN ĐIỀU KHIỂN ĐA PHƯƠNG THỨC (UPDATE UI)
    // =========================================================================
    const updateUI = () => {
      const isEn = ctx.getLang() === 'en';
      const shapeInfo = SHAPES_INFO[state.shape] || SHAPES_INFO.cuboid;
      const curObj = REAL_OBJECTS[state.selectedObjectId] || REAL_OBJECTS.speaker;

      // Cập nhật công thức và ghi chú đáy màn hình
      if (state.subMode === 'object') {
        ctx.setFormula(isEn ? `Object: ${curObj.nameEn} ➔ Shape: ${SHAPES_INFO[curObj.targetShape].en}` : `Đồ vật: ${curObj.nameVi} ➔ Hình khối: ${SHAPES_INFO[curObj.targetShape].vi}`);
        ctx.setBottomNote(isEn ? curObj.solEn : curObj.solVi);
      } else {
        ctx.setFormula(isEn
          ? `${shapeInfo.en}: 6 Faces • 12 Edges (4+4+4) • 8 Vertices (4+4)`
          : `${shapeInfo.vi}: 6 Mặt • 12 Cạnh (4+4+4) • 8 Đỉnh (4+4)`);
        ctx.setBottomNote(isEn
          ? `Interactive 3D Net Unfolding & Face-Edge-Vertex Inspector. Drag to rotate 360°!`
          : `Mô phỏng Trải phẳng Khai triển 3D & Đếm Mặt - Cạnh - Đỉnh. Kéo chuột để xoay 360°!`);
      }

      // HUD TRÁI (LEFT PANEL): ĐIỀU KHIỂN CHÍNH
      ctx.leftHud.innerHTML = `
        <!-- Theme & Orientation Toolbar -->
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            ${['sky','candy','mint','orange'].map(thk => `
              <button class="mdl-btn ${state.currentTheme === thk ? 'active' : ''}" id="r6-th-${thk}" style="padding:4px 8px;font-size:0.75rem;border-radius:14px;">
                ${thk==='sky'?'☁️ Mây Xanh':thk==='candy'?'🌸 Kẹo Bông':thk==='mint'?'🍀 Bạc Hà':'🍊 Nắng Cam'}
              </button>
            `).join('')}
          </div>
          <button class="mdl-btn" id="r6-spin-toggle" style="padding:4px 8px;font-size:0.75rem;">
            ${state.autoSpin ? '⏸ Dừng' : '🔄 Tự xoay'}
          </button>
        </div>

        <!-- Mode Switcher Tabs -->
        <div style="display:flex;gap:6px;background:rgba(0,0,0,0.25);padding:4px;border-radius:14px;margin-bottom:12px;">
          <button class="mdl-btn ${state.subMode === 'net' ? 'mdl-btn-primary' : ''}" id="r6-mode-net" style="flex:1;font-size:0.82rem;font-weight:700;">
            📐 ${isEn ? 'Grades 2-3: Net & Edges' : 'Lớp 2-3: Mặt-Cạnh-Đỉnh & Khai triển'}
          </button>
          <button class="mdl-btn ${state.subMode === 'object' ? 'mdl-btn-success' : ''}" id="r6-mode-object" style="flex:1;font-size:0.82rem;font-weight:700;">
            🎁 ${isEn ? 'Grade 1: Object Morphing' : 'Lớp 1: Khám phá đồ vật'}
          </button>
        </div>

        ${state.subMode === 'object' ? `
          <!-- CHẾ ĐỘ LỚP 1: ĐỒ VẬT THỰC TẾ BIẾN THÀNH HÌNH KHỐI -->
          <div style="background:rgba(255,255,255,0.08);border:1.5px solid rgba(250,204,21,0.5);border-radius:14px;padding:10px;margin-bottom:12px;">
            <div style="font-size:0.85rem;color:#FEF08A;font-weight:800;text-transform:uppercase;">🌟 LỚP 1 • KHÁM PHÁ TOÁN HỌC</div>
            <div style="font-size:0.95rem;font-weight:800;color:#FFFFFF;margin:4px 0;">${curObj.icon} ${isEn ? curObj.nameEn : curObj.nameVi}</div>
            <div style="font-size:0.82rem;color:#E2E8F0;line-height:1.4;">${isEn ? curObj.promptEn : curObj.promptVi}</div>
          </div>

          <!-- Danh sách đồ vật khối hộp chữ nhật -->
          <div class="mdl-section-title" style="margin-top:6px;">📦 b) Khối hộp chữ nhật (Cuboid):</div>
          <div class="mdl-control-row" style="margin-bottom:8px;">
            ${['speaker', 'aquarium', 'toybox', 'cookiebox'].map(id => `
              <button class="mdl-btn ${state.selectedObjectId === id ? 'active' : ''}" id="r6-obj-${id}" style="font-size:0.78rem;flex:1;">
                ${REAL_OBJECTS[id].icon} ${isEn ? REAL_OBJECTS[id].nameEn : REAL_OBJECTS[id].nameVi}
              </button>
            `).join('')}
          </div>

          <!-- Danh sách đồ vật khối lập phương -->
          <div class="mdl-section-title">🎲 a) Khối lập phương (Cube):</div>
          <div class="mdl-control-row" style="margin-bottom:12px;">
            ${['gift', 'dice', 'rubik', 'wood'].map(id => `
              <button class="mdl-btn ${state.selectedObjectId === id ? 'active' : ''}" id="r6-obj-${id}" style="font-size:0.78rem;flex:1;">
                ${REAL_OBJECTS[id].icon} ${isEn ? REAL_OBJECTS[id].nameEn : REAL_OBJECTS[id].nameVi}
              </button>
            `).join('')}
          </div>

          <!-- Thanh trượt & nút biến hình -->
          <div style="background:rgba(0,0,0,0.3);border-radius:12px;padding:10px;">
            <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:700;margin-bottom:4px;">
              <span>🧸 Đồ vật thực tế</span>
              <span id="r6-morph-perc" style="color:#38BDF8;">${Math.round(state.morphProgress * 100)}%</span>
              <span>🧊 Khối hình học</span>
            </div>
            <input type="range" class="mdl-slider" id="r6-morph-slider" min="0" max="100" value="${Math.round(state.morphProgress * 100)}" style="width:100%;">
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button class="mdl-btn mdl-btn-primary" id="r6-btn-morph" style="flex:1.2;font-size:0.85rem;font-weight:800;">
                🪄 ${isEn ? 'Transform to Solid' : 'Biến thành khối'}
              </button>
              <button class="mdl-btn" id="r6-btn-unmorph" style="flex:1;font-size:0.82rem;">
                ↩ ${isEn ? 'Real Object' : 'Về đồ vật'}
              </button>
            </div>
          </div>
        ` : `
          <!-- CHẾ ĐỘ LỚP 2-3: KHỐI LẬP PHƯƠNG & HỘP CHỮ NHẬT CHUYÊN SÂU -->
          <!-- Chọn khối chính -->
          <div style="display:flex;gap:8px;margin-bottom:10px;">
            <button class="mdl-btn ${state.shape === 'cuboid' ? 'active mdl-btn-primary' : ''}" id="r6-pick-cuboid" style="flex:1;font-size:0.88rem;font-weight:800;padding:8px 0;">
              📦 ${isEn ? 'Cuboid' : 'Khối hộp chữ nhật'}
            </button>
            <button class="mdl-btn ${state.shape === 'cube' ? 'active mdl-btn-primary' : ''}" id="r6-pick-cube" style="flex:1;font-size:0.88rem;font-weight:800;padding:8px 0;">
              🎲 ${isEn ? 'Cube' : 'Khối lập phương'}
            </button>
          </div>

          <!-- Khai triển 3D (Net Unfolding) -->
          <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(56,189,248,0.3);border-radius:12px;padding:10px;margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.85rem;font-weight:700;margin-bottom:4px;">
              <span>✂️ ${isEn ? 'Unfold 3D Net' : 'Khai triển trải phẳng 3D'}</span>
              <span id="r6-unfold-perc" style="color:#FACC15;font-weight:800;">${Math.round(state.unfold * 100)}%</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:#94A3B8;margin-bottom:2px;">
              <span>📦 Đóng (0%)</span>
              <span>📄 Mở trải phẳng (100%)</span>
            </div>
            <input type="range" class="mdl-slider" id="r6-net-slider" min="0" max="100" value="${Math.round(state.unfold * 100)}" style="width:100%;">
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button class="mdl-btn mdl-btn-warn" id="r6-btn-fold" style="flex:1;font-size:0.82rem;font-weight:700;">
                📦 ${isEn ? 'Fold Solid' : 'Gấp lại (0%)'}
              </button>
              <button class="mdl-btn mdl-btn-success" id="r6-btn-unfold" style="flex:1;font-size:0.82rem;font-weight:700;">
                📄 ${isEn ? 'Unfold Flat' : 'Trải ra (100%)'}
              </button>
            </div>
          </div>

          <!-- Thanh khảo sát Mặt - Cạnh - Đỉnh -->
          <div class="mdl-section-title" style="margin-top:6px;">🔍 ${isEn ? 'Inspect Components' : 'Khảo sát Mặt - Cạnh - Đỉnh'}:</div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
            <button class="mdl-btn ${state.highlightTarget === 'faces' ? 'active' : ''}" id="r6-hl-faces" style="text-align:left;font-size:0.82rem;padding:6px 10px;background:rgba(16,185,129,0.15);border-color:#10B981;">
              🟩 <strong>1. ${isEn ? 'Faces' : 'Mặt'}:</strong> 6 ${isEn ? 'faces (2 bases + 4 sides)' : 'mặt (2 mặt đáy + 4 mặt xung quanh)'}
            </button>
            <button class="mdl-btn ${state.highlightTarget === 'edges' ? 'active' : ''}" id="r6-hl-edges" style="text-align:left;font-size:0.82rem;padding:6px 10px;background:rgba(2,132,199,0.15);border-color:#0284C7;">
              📏 <strong>2. ${isEn ? 'Edges' : 'Cạnh'}:</strong> ${isEn ? '4 Top + 4 Bottom + 4 Vertical = 12' : '4 Trên + 4 Dưới + 4 Nối đứng = 12 cạnh'}
            </button>
            <button class="mdl-btn ${state.highlightTarget === 'vertices' ? 'active' : ''}" id="r6-hl-vertices" style="text-align:left;font-size:0.82rem;padding:6px 10px;background:rgba(236,72,153,0.15);border-color:#EC4899;">
              🔴 <strong>3. ${isEn ? 'Vertices' : 'Đỉnh'}:</strong> ${isEn ? '4 Top + 4 Bottom = 8 vertices' : '4 Trên + 4 Dưới = 8 đỉnh'}
            </button>
          </div>

          <!-- Nút trình chiếu tự động lần lượt -->
          <div style="display:flex;gap:6px;margin-bottom:10px;">
            <button class="mdl-btn ${state.tourActive ? 'mdl-btn-danger' : 'mdl-btn-primary'}" id="r6-btn-tour" style="flex:1.5;font-size:0.82rem;font-weight:800;">
              ${state.tourActive ? '⏹ Đang trình chiếu...' : '▶ Trình chiếu (Mặt ➔ Cạnh ➔ Đỉnh)'}
            </button>
            <button class="mdl-btn" id="r6-btn-reset" style="flex:1;font-size:0.82rem;">
              🔄 ${isEn ? 'Reset' : 'Đặt lại'}
            </button>
          </div>
        `}

        <!-- Đố vui nhận diện hình học -->
        <div class="mdl-challenge-box" style="margin-top:10px;">
          <div class="mdl-section-title" style="margin-top:0;color:#FEF08A;">🎯 ${isEn ? 'Quick Challenge' : 'Đố vui tương tác cùng Endy'}</div>
          ${!state.challenge
            ? `<button class="mdl-btn mdl-btn-warn" style="width:100%;font-weight:700;" id="r6-new-ch">
                 ❓ ${isEn ? 'Start Question' : 'Bắt đầu câu hỏi thử thách'}
               </button>`
            : `<div class="mdl-challenge-q" style="font-size:0.85rem;">${state.challenge.text}</div>
               <div class="mdl-control-row">
                 <button class="mdl-btn mdl-btn-success" id="r6-check-ch" style="font-size:0.8rem;">${isEn ? 'Check answer' : 'Kiểm tra'}</button>
                 <button class="mdl-btn" id="r6-new-ch" style="font-size:0.8rem;">${isEn ? 'Next' : 'Câu khác'}</button>
               </div>
               ${state.challengeMsg}`}
        </div>
      `;

      // HUD PHẢI (RIGHT PANEL): BẢNG TRA CỨU HÌNH HỌC TOÀN DIỆN
      ctx.rightHud.innerHTML = `
        <div class="mdl-section-title">🔎 ${isEn ? 'Solid Architecture' : 'Hồ sơ Cấu tạo Hình học'}</div>
        <div class="mdl-2d-card" style="background:rgba(255,255,255,0.92);color:#0F172A;border-radius:14px;padding:12px;">
          <div style="font-family:'Baloo 2',cursive;font-size:1.35rem;font-weight:800;color:#0284C7;text-align:center;">
            ${isEn ? shapeInfo.en : shapeInfo.vi}
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0;text-align:center;">
            <div style="background:#E0F2FE;padding:8px 4px;border-radius:10px;border:1px solid #7DD3FC;">
              <div style="font-size:0.75rem;color:#0369A1;font-weight:700;">${isEn ? 'Faces' : 'Số mặt'}</div>
              <div style="font-size:1.3rem;font-weight:800;color:#0284C7;">${shapeInfo.faces}</div>
            </div>
            <div style="background:#FEF3C7;padding:8px 4px;border-radius:10px;border:1px solid #FCD34D;">
              <div style="font-size:0.75rem;color:#B45309;font-weight:700;">${isEn ? 'Edges' : 'Số cạnh'}</div>
              <div style="font-size:1.3rem;font-weight:800;color:#D97706;">${shapeInfo.edges}</div>
            </div>
            <div style="background:#FCE7F3;padding:8px 4px;border-radius:10px;border:1px solid #F472B6;">
              <div style="font-size:0.75rem;color:#BE185D;font-weight:700;">${isEn ? 'Vertices' : 'Số đỉnh'}</div>
              <div style="font-size:1.3rem;font-weight:800;color:#DB2777;">${shapeInfo.verts}</div>
            </div>
          </div>

          <div style="background:#F1F5F9;padding:8px 10px;border-radius:10px;font-size:0.82rem;line-height:1.45;color:#334155;">
            <strong>📐 ${isEn ? 'Formula & Structure' : 'Công thức cấu tạo'}:</strong><br>
            • ${isEn ? 'Edges' : 'Cạnh'}: 4 ${isEn ? 'top' : 'trên'} + 4 ${isEn ? 'bottom' : 'dưới'} + 4 ${isEn ? 'vertical' : 'nối'} = <strong>12</strong><br>
            • ${isEn ? 'Vertices' : 'Đỉnh'}: 4 ${isEn ? 'top' : 'trên'} + 4 ${isEn ? 'bottom' : 'dưới'} = <strong>8</strong>
          </div>

          <div style="margin-top:10px;font-size:0.84rem;color:#1E293B;">
            🌍 <strong>${isEn ? 'Real-world examples' : 'Đồ vật đời sống'}:</strong><br>
            <span style="color:#0284C7;font-weight:700;">${isEn ? shapeInfo.realEn : shapeInfo.realVi}</span>
          </div>
        </div>

        <!-- 9 Hình học khác để tra cứu nhanh -->
        <div class="mdl-section-title" style="margin-top:14px;">🏛️ ${isEn ? 'Other Shapes in Museum' : 'Bảo tàng 9 hình học 2D/3D'}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          ${Object.keys(SHAPES_INFO).map(k => `
            <button class="mdl-btn ${state.shape === k ? 'active' : ''}" id="r6-nav-${k}" style="font-size:0.75rem;padding:5px 6px;">
              ${isEn ? SHAPES_INFO[k].en.replace(' (2D)','') : SHAPES_INFO[k].vi.replace(' (2D)','')}
            </button>
          `).join('')}
        </div>
      `;

      // GẮN SỰ KIỆN TƯƠNG TÁC (EVENT LISTENERS)
      // Theme buttons
      ['sky','candy','mint','orange'].forEach(thk => {
        const b = document.getElementById(`r6-th-${thk}`);
        if (b) b.onclick = () => { applyTheme(thk); rebuild3D(); };
      });

      // Spin toggle
      const spinBtn = document.getElementById('r6-spin-toggle');
      if (spinBtn) spinBtn.onclick = () => { state.autoSpin = !state.autoSpin; updateUI(); };

      // Mode Switchers
      const mNet = document.getElementById('r6-mode-net');
      if (mNet) mNet.onclick = () => {
        state.subMode = 'net';
        state.shape = 'cuboid';
        state.unfold = 0;
        state.highlightTarget = null;
        rebuild3D();
      };

      const mObj = document.getElementById('r6-mode-object');
      if (mObj) mObj.onclick = () => {
        state.subMode = 'object';
        state.morphProgress = 0;
        rebuild3D();
      };

      // Chế độ Lớp 1: Chọn đồ vật
      Object.keys(REAL_OBJECTS).forEach(id => {
        const b = document.getElementById(`r6-obj-${id}`);
        if (b) b.onclick = () => {
          state.selectedObjectId = id;
          state.morphProgress = 0;
          ctx.playTone(640);
          rebuild3D();
        };
      });

      // Slider biến hình
      const morphSl = document.getElementById('r6-morph-slider');
      if (morphSl) morphSl.oninput = (e) => {
        const v = parseInt(e.target.value) / 100;
        applyMorph(v);
        const pEl = document.getElementById('r6-morph-perc');
        if (pEl) pEl.innerText = `${Math.round(v * 100)}%`;
      };

      const btnMorph = document.getElementById('r6-btn-morph');
      if (btnMorph) btnMorph.onclick = () => animateMorphTo(1.0);

      const btnUnmorph = document.getElementById('r6-btn-unmorph');
      if (btnUnmorph) btnUnmorph.onclick = () => animateMorphTo(0.0);

      // Chế độ Lớp 2-3: Chọn khối lập phương / khối hộp chữ nhật
      const pickCuboid = document.getElementById('r6-pick-cuboid');
      if (pickCuboid) pickCuboid.onclick = () => {
        state.shape = 'cuboid';
        state.unfold = 0;
        state.highlightTarget = null;
        ctx.playTone(600);
        rebuild3D();
      };

      const pickCube = document.getElementById('r6-pick-cube');
      if (pickCube) pickCube.onclick = () => {
        state.shape = 'cube';
        state.unfold = 0;
        state.highlightTarget = null;
        ctx.playTone(700);
        rebuild3D();
      };

      // Slider Khai triển
      const netSl = document.getElementById('r6-net-slider');
      if (netSl) netSl.oninput = (e) => {
        const v = parseInt(e.target.value) / 100;
        state.unfold = v;
        applyUnfoldRotations(v);
        const pEl = document.getElementById('r6-unfold-perc');
        if (pEl) pEl.innerText = `${Math.round(v * 100)}%`;
      };

      const btnFold = document.getElementById('r6-btn-fold');
      if (btnFold) btnFold.onclick = () => animateUnfoldTo(0.0);

      const btnUnfold = document.getElementById('r6-btn-unfold');
      if (btnUnfold) btnUnfold.onclick = () => animateUnfoldTo(1.0);

      // Nút Khảo sát Mặt - Cạnh - Đỉnh
      const hlF = document.getElementById('r6-hl-faces');
      if (hlF) hlF.onclick = () => {
        state.highlightTarget = (state.highlightTarget === 'faces' ? null : 'faces');
        ctx.playTone(550);
        rebuild3D();
        ctx.speak(isEn ? '6 faces of the 3D solid' : 'Khối hình gồm 6 mặt: 2 mặt đáy và 4 mặt xung quanh');
      };

      const hlE = document.getElementById('r6-hl-edges');
      if (hlE) hlE.onclick = () => {
        state.highlightTarget = (state.highlightTarget === 'edges' ? null : 'edges');
        ctx.playTone(680);
        rebuild3D();
        ctx.speak(isEn ? '12 edges: 4 top, 4 bottom, and 4 vertical' : 'Khối hình gồm 12 cạnh: 4 cạnh trên, 4 cạnh dưới và 4 cạnh nối đứng');
      };

      const hlV = document.getElementById('r6-hl-vertices');
      if (hlV) hlV.onclick = () => {
        state.highlightTarget = (state.highlightTarget === 'vertices' ? null : 'vertices');
        ctx.playTone(820);
        rebuild3D();
        ctx.speak(isEn ? '8 vertices: 4 top corners and 4 bottom corners' : 'Khối hình gồm 8 đỉnh: 4 đỉnh ở trên và 4 đỉnh ở dưới');
      };

      // Nút Trình chiếu lần lượt
      const btnTour = document.getElementById('r6-btn-tour');
      if (btnTour) btnTour.onclick = () => startSequentialTour();

      const btnReset = document.getElementById('r6-btn-reset');
      if (btnReset) btnReset.onclick = () => {
        if (tourTimer) clearTimeout(tourTimer);
        state.tourActive = false;
        state.highlightTarget = null;
        state.unfold = 0;
        rebuild3D();
      };

      // Nút chọn các hình học khác ở panel phải
      Object.keys(SHAPES_INFO).forEach(k => {
        const b = document.getElementById(`r6-nav-${k}`);
        if (b) b.onclick = () => {
          state.subMode = (k === 'cube' || k === 'cuboid') ? 'net' : 'all_shapes';
          state.shape = k;
          state.unfold = 0;
          state.highlightTarget = null;
          ctx.playTone(660);
          rebuild3D();
        };
      });

      // Đố vui nhận diện hình học
      const newCh = document.getElementById('r6-new-ch');
      if (newCh) newCh.onclick = () => {
        const keys = ['cube', 'cuboid', 'sphere', 'cylinder', 'cone'];
        const pick = keys[Math.floor(Math.random() * keys.length)];
        const inf = SHAPES_INFO[pick];
        state.challenge = {
          ans: pick,
          text: isEn ? `Which 3D shape looks like: <b>${inf.realEn}</b>? Select it above!` : `Đồ vật nào sau đây có dạng hình gì: <b>${inf.realVi}</b>? Hãy chọn hình đúng!`
        };
        state.challengeMsg = '';
        updateUI();
      };

      const checkCh = document.getElementById('r6-check-ch');
      if (checkCh) checkCh.onclick = () => {
        if (!state.challenge) return;
        const ok = (state.shape === state.challenge.ans);
        if (ok) {
          ctx.playTone(880);
          state.challengeMsg = `<div class="mdl-feedback-pill ok">🎉 ${isEn ? 'Excellent! Correct answer!' : 'Chính xác! Em giỏi lắm!'}</div>`;
          ctx.speak(isEn ? 'Excellent! Correct answer!' : 'Chính xác! Em giỏi lắm!');
        } else {
          ctx.playTone(330);
          state.challengeMsg = `<div class="mdl-feedback-pill err">❌ ${isEn ? 'Not quite right. Try again!' : 'Chưa đúng rồi. Em hãy chọn hình khác nhé!'}</div>`;
        }
        updateUI();
      };
    };

    // Bắt đầu khởi tạo phòng 3D
    rebuild3D();
  }
};
