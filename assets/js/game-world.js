    function createVillageDecor(sceneRef) {
      const THREE_NS = window.THREE;
      const village = new THREE_NS.Group();

      const path = new THREE_NS.Mesh(
        new THREE_NS.PlaneGeometry(26, 3.2),
        new THREE_NS.MeshStandardMaterial({ color: 0xb48e66, roughness: 0.9, metalness: 0.04 })
      );
      path.rotation.x = -Math.PI / 2;
      path.position.set(0, -0.255, 8.5);
      village.add(path);

      const fenceMat = new THREE_NS.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.72, metalness: 0.03 });
      for (let i = -10; i <= 10; i += 2) {
        const postL = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(0.12, 0.7, 0.12), fenceMat);
        postL.position.set(i, 0.05, -7.6);
        village.add(postL);
        const postR = postL.clone();
        postR.position.z = 7.6;
        village.add(postR);
      }
      for (let i = 0; i < 2; i += 1) {
        const railL = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(20.4, 0.08, 0.08), fenceMat);
        railL.position.set(0, -0.18 + i * 0.25, -7.6);
        village.add(railL);
        const railR = railL.clone();
        railR.position.z = 7.6;
        village.add(railR);
      }

      const house = new THREE_NS.Group();
      const houseBody = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(3.6, 2.2, 3),
        new THREE_NS.MeshStandardMaterial({ color: 0xf5deb3, roughness: 0.62, metalness: 0.02 })
      );
      houseBody.position.y = 1.1;
      house.add(houseBody);
      const roof = new THREE_NS.Mesh(
        new THREE_NS.ConeGeometry(2.45, 1.5, 4),
        new THREE_NS.MeshStandardMaterial({ color: 0xa16207, roughness: 0.58, metalness: 0.04 })
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 2.85;
      house.add(roof);
      const chimney = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(0.3, 0.9, 0.3),
        new THREE_NS.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.9 })
      );
      chimney.position.set(0.9, 3.15, -0.5);
      house.add(chimney);
      const door = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(0.7, 1.2, 0.08),
        new THREE_NS.MeshStandardMaterial({ color: 0x7c4a1f, roughness: 0.7 })
      );
      door.position.set(0, 0.35, 1.55);
      door.userData.interactableType = "houseDoor";
      door.userData.interactableName = "进入房屋";
      house.add(door);
      const knob = new THREE_NS.Mesh(
        new THREE_NS.SphereGeometry(0.04, 10, 10),
        new THREE_NS.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.35 })
      );
      knob.position.set(0.25, 0.35, 1.6);
      house.add(knob);
      const stair = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(1.1, 0.18, 0.5),
        new THREE_NS.MeshStandardMaterial({ color: 0x9a7b5f, roughness: 0.88 })
      );
      stair.position.set(0, -0.18, 1.75);
      house.add(stair);
      const windowMat = new THREE_NS.MeshStandardMaterial({
        color: 0x93c5fd,
        emissive: 0x60a5fa,
        emissiveIntensity: 0.14,
        roughness: 0.18,
        metalness: 0.08
      });
      const windowL = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(0.58, 0.58, 0.05), windowMat);
      windowL.position.set(-1.05, 1.05, 1.53);
      house.add(windowL);
      const windowR = windowL.clone();
      windowR.position.x = 1.05;
      house.add(windowR);
      const windowSide = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(0.05, 0.54, 0.72), windowMat);
      windowSide.position.set(-1.78, 1.0, 0);
      house.add(windowSide);
      house.position.set(-8.5, -0.26, 11.2);
      village.add(house);

      const barn = new THREE_NS.Group();
      const barnBody = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(3.8, 2.4, 2.8),
        new THREE_NS.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.58, metalness: 0.03 })
      );
      barnBody.position.y = 1.2;
      barn.add(barnBody);
      const barnRoof = new THREE_NS.Mesh(
        new THREE_NS.ConeGeometry(2.35, 1.35, 4),
        new THREE_NS.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55, metalness: 0.05 })
      );
      barnRoof.rotation.y = Math.PI / 4;
      barnRoof.position.y = 2.9;
      barn.add(barnRoof);
      barn.position.set(8.6, -0.26, 11.6);
      village.add(barn);

      const treeTrunkMat = new THREE_NS.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.78, metalness: 0.02 });
      const treeLeafMat = new THREE_NS.MeshStandardMaterial({ color: 0x2f8a3a, roughness: 0.58, metalness: 0.01 });
      const treePositions = [[-12, -4], [11, -5], [-11, 5], [12, 5], [0, -10]];
      treePositions.forEach((pos) => {
        const tree = new THREE_NS.Group();
        const trunk = new THREE_NS.Mesh(new THREE_NS.CylinderGeometry(0.22, 0.28, 1.8, 8), treeTrunkMat);
        trunk.position.y = 0.65;
        tree.add(trunk);
        const leaves = new THREE_NS.Mesh(new THREE_NS.SphereGeometry(1.0, 12, 10), treeLeafMat);
        leaves.position.y = 1.9;
        tree.add(leaves);
        const leaves2 = new THREE_NS.Mesh(new THREE_NS.SphereGeometry(0.72, 10, 8), treeLeafMat);
        leaves2.position.set(0.4, 2.35, -0.2);
        tree.add(leaves2);
        tree.position.set(pos[0], -0.26, pos[1]);
        village.add(tree);
      });

      sceneRef.add(village);
      return { houseDoor: door };
    }

    function createBoundaryScenery(sceneRef) {
      const THREE_NS = window.THREE;
      const surfacePack = getWorldSurfacePack(THREE_NS);
      const boundary = new THREE_NS.Group();
      animatedWaterMaterials = [];
      // Deterministic random for stable cinematic composition across reloads.
      let seedState = 732451;
      function rand() {
        seedState += 0x6D2B79F5;
        let t = seedState;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      }

      const farGroundGeo = new THREE_NS.CircleGeometry(41, 160);
      const farPos = farGroundGeo.attributes.position;
      for (let i = 1; i < farPos.count; i += 1) {
        const x = farPos.getX(i);
        const y = farPos.getY(i);
        const radius = Math.sqrt(x * x + y * y);
        const radial = Math.max(0, (radius - 10) / 31);
        const height = (Math.sin(x * 0.22) + Math.cos(y * 0.24)) * 0.09 + (rand() - 0.5) * 0.08;
        farPos.setZ(i, height * radial);
      }
      farGroundGeo.computeVertexNormals();
      const farGround = new THREE_NS.Mesh(
        farGroundGeo,
        new THREE_NS.MeshStandardMaterial({
          color: 0xb3cf9f,
          roughness: 0.96,
          map: surfacePack.forestMap,
          bumpMap: surfacePack.forestBump,
          bumpScale: 0.26
        })
      );
      farGround.rotation.x = -Math.PI / 2;
      farGround.position.y = -0.31;
      farGround.receiveShadow = true;
      boundary.add(farGround);

      const outerRing = new THREE_NS.Mesh(
        new THREE_NS.RingGeometry(31, 44, 220),
        new THREE_NS.MeshStandardMaterial({
          color: 0xafc89a,
          roughness: 0.95,
          map: surfacePack.grassMap,
          bumpMap: surfacePack.grassBump,
          bumpScale: 0.2
        })
      );
      outerRing.rotation.x = -Math.PI / 2;
      outerRing.position.y = -0.302;
      outerRing.receiveShadow = true;
      boundary.add(outerRing);

      const mountainMatA = new THREE_NS.MeshStandardMaterial({
        color: 0xc0c7c3,
        roughness: 0.95,
        map: surfacePack.cliffMap,
        bumpMap: surfacePack.cliffBump,
        bumpScale: 0.72
      });
      const mountainMatB = new THREE_NS.MeshStandardMaterial({
        color: 0xb2bab5,
        roughness: 0.93,
        map: surfacePack.cliffMap,
        bumpMap: surfacePack.cliffBump,
        bumpScale: 0.58
      });
      const mountainMatC = new THREE_NS.MeshStandardMaterial({
        color: 0x9ea9a3,
        roughness: 0.94,
        map: surfacePack.rockMap,
        bumpMap: surfacePack.rockBump,
        bumpScale: 0.32
      });

      function createMountainGeometry(seed, sharpness = 1) {
        const geo = new THREE_NS.CylinderGeometry(0.52, 2.7, 1, 18, 9, false);
        const pos = geo.attributes.position;
        for (let j = 0; j < pos.count; j += 1) {
          const x = pos.getX(j);
          const y = pos.getY(j);
          const z = pos.getZ(j);
          const t = y + 0.5;
          const angle = Math.atan2(z, x);
          const ridge = Math.sin(angle * (3.8 + seed * 2.2) + seed * 9.4) * 0.12;
          const fold = Math.sin((x * 2.4 + z * 1.8) * (1 + seed * 0.4)) * 0.05;
          const noise = (rand() - 0.5) * 0.06;
          const taper = 1 - t * (0.6 + 0.18 * sharpness);
          const bulge = 1 + (1 - t) * 0.22;
          const radial = Math.max(0.08, taper * bulge + ridge + fold + noise);
          let nx = x * radial;
          let nz = z * radial * (0.92 + 0.18 * Math.sin(angle * 2.1 + seed * 6.2));
          let ny = y + (1 - t) * (Math.sin(x * 1.7 + seed * 7.1) + Math.cos(z * 1.9 + seed * 5.3)) * 0.04;
          if (t > 0.72) {
            ny += (t - 0.72) * 0.34 * sharpness;
            nx *= 0.9;
            nz *= 0.9;
          }
          pos.setXYZ(j, nx, ny, nz);
        }
        geo.computeVertexNormals();
        return geo;
      }

      function placeMountainArc(count, angleStart, angleEnd, radiusBase, radiusVar, heightMin, heightVar, widthMin, widthVar, mats, sharpness) {
        for (let i = 0; i < count; i += 1) {
          const ratio = count === 1 ? 0.5 : (i / (count - 1));
          const angle = angleStart + (angleEnd - angleStart) * ratio + (rand() - 0.5) * 0.05;
          const radius = radiusBase + rand() * radiusVar;
          const height = heightMin + rand() * heightVar;
          const width = widthMin + rand() * widthVar;
          const geo = createMountainGeometry(rand(), sharpness);
          const mesh = new THREE_NS.Mesh(geo, mats[i % mats.length]);
          mesh.scale.set(width, height, width * (0.8 + rand() * 0.35));
          mesh.position.set(Math.cos(angle) * radius, -0.3 + height * 0.5, Math.sin(angle) * radius);
          mesh.rotation.y = rand() * Math.PI;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          boundary.add(mesh);
        }
      }

      // Cinematic composition: one far frontal range + side enclosing low ridges.
      placeMountainArc(24, Math.PI * 0.34, Math.PI * 0.66, 39, 4.8, 9.2, 7.4, 3.1, 3.0, [mountainMatA, mountainMatB], 1.2);
      placeMountainArc(16, Math.PI * 0.16, Math.PI * 0.33, 31, 3.8, 4.6, 3.9, 2.3, 1.9, [mountainMatB, mountainMatC], 0.78);
      placeMountainArc(16, Math.PI * 0.67, Math.PI * 0.84, 31, 3.8, 4.6, 3.9, 2.3, 1.9, [mountainMatB, mountainMatC], 0.78);
      placeMountainArc(14, Math.PI * 1.2, Math.PI * 1.78, 40, 4.4, 3.2, 2.7, 2.1, 1.6, [mountainMatC, mountainMatB], 0.58);

      const lakeMat = new THREE_NS.MeshStandardMaterial({
        color: 0x8fd0e8,
        map: surfacePack.waterMap,
        bumpMap: surfacePack.waterBump,
        bumpScale: 0.18,
        emissive: 0x0b5f8d,
        emissiveIntensity: 0.06,
        roughness: 0.14,
        metalness: 0.2,
        transparent: true,
        opacity: 0.92
      });
      animatedWaterMaterials.push(lakeMat);
      const shoreMat = new THREE_NS.MeshStandardMaterial({
        color: 0xd5c3a0,
        roughness: 0.9,
        map: surfacePack.sandMap,
        bumpMap: surfacePack.sandBump,
        bumpScale: 0.18
      });
      const wetShoreMat = new THREE_NS.MeshStandardMaterial({
        color: 0xc5b598,
        roughness: 0.6,
        map: surfacePack.wetSandMap,
        bumpMap: surfacePack.wetSandBump,
        bumpScale: 0.11,
        transparent: true,
        opacity: 0.78
      });
      const lakes = [
        // Main lake in middle distance, guaranteed visible from spawn.
        { x: 0, z: 20, rx: 16.6, rz: 9.2 },
        // Side lakes keep the world rich without stealing center focus.
        { x: -22, z: 12, rx: 6.8, rz: 4.3 },
        { x: 22, z: 12, rx: 6.6, rz: 4.1 }
      ];
      const lakeGeo = new THREE_NS.CircleGeometry(1, 56);
      const lakePos = lakeGeo.attributes.position;
      for (let i = 1; i < lakePos.count; i += 1) {
        const x = lakePos.getX(i);
        const y = lakePos.getY(i);
        const r = Math.sqrt(x * x + y * y);
        const wobble = 0.92 + 0.13 * Math.sin(i * 0.9) + (rand() - 0.5) * 0.07;
        const scale = r > 0 ? wobble : 1;
        lakePos.setXY(i, x * scale, y * scale);
      }
      lakeGeo.computeVertexNormals();
      lakes.forEach((lake) => {
        const shore = new THREE_NS.Mesh(new THREE_NS.RingGeometry(1, 1.16, 48), shoreMat);
        shore.scale.set(lake.rx * 1.16, lake.rz * 1.16, 1);
        shore.rotation.x = -Math.PI / 2;
        shore.position.set(lake.x, -0.245, lake.z);
        shore.receiveShadow = true;
        boundary.add(shore);

        const wetShore = new THREE_NS.Mesh(new THREE_NS.RingGeometry(1, 1.08, 48), wetShoreMat);
        wetShore.scale.set(lake.rx * 1.1, lake.rz * 1.1, 1);
        wetShore.rotation.x = -Math.PI / 2;
        wetShore.position.set(lake.x, -0.241, lake.z);
        wetShore.receiveShadow = true;
        boundary.add(wetShore);

        const mesh = new THREE_NS.Mesh(lakeGeo, lakeMat);
        mesh.scale.set(lake.rx, lake.rz, 1);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(lake.x, -0.24, lake.z);
        mesh.receiveShadow = true;
        boundary.add(mesh);

        const reedMat = new THREE_NS.MeshStandardMaterial({ color: 0x5c7d39, roughness: 0.86 });
        const edgeDetailCount = Math.max(20, Math.floor((lake.rx + lake.rz) * 1.3));
        for (let i = 0; i < edgeDetailCount; i += 1) {
          const theta = (i / edgeDetailCount) * Math.PI * 2 + rand() * 0.25;
          const reed = new THREE_NS.Mesh(
            new THREE_NS.CylinderGeometry(0.02, 0.03, 0.35 + rand() * 0.24, 5),
            reedMat
          );
          reed.position.set(
            lake.x + Math.cos(theta) * (lake.rx * 1.05 + (rand() - 0.5) * 0.6),
            -0.11,
            lake.z + Math.sin(theta) * (lake.rz * 1.05 + (rand() - 0.5) * 0.6)
          );
          reed.rotation.y = rand() * Math.PI;
          boundary.add(reed);
        }

        const pebbleCount = Math.max(22, Math.floor((lake.rx + lake.rz) * 1.35));
        for (let i = 0; i < pebbleCount; i += 1) {
          const theta = (i / pebbleCount) * Math.PI * 2 + rand() * 0.33;
          const pebble = new THREE_NS.Mesh(
            new THREE_NS.DodecahedronGeometry(0.08 + rand() * 0.11, 0),
            new THREE_NS.MeshStandardMaterial({
              color: 0xa7aca8,
              roughness: 0.9,
              map: surfacePack.rockMap,
              bumpMap: surfacePack.rockBump,
              bumpScale: 0.14
            })
          );
          pebble.position.set(
            lake.x + Math.cos(theta) * (lake.rx * 1.23 + (rand() - 0.5) * 0.55),
            -0.205 + rand() * 0.03,
            lake.z + Math.sin(theta) * (lake.rz * 1.22 + (rand() - 0.5) * 0.55)
          );
          pebble.scale.y = 0.6 + rand() * 0.8;
          boundary.add(pebble);
        }
      });

      const rockMat = new THREE_NS.MeshStandardMaterial({
        color: 0xc7cdca,
        roughness: 0.92,
        map: surfacePack.rockMap,
        bumpMap: surfacePack.rockBump,
        bumpScale: 0.24
      });
      for (let i = 0; i < 78; i += 1) {
        const rock = new THREE_NS.Mesh(
          new THREE_NS.DodecahedronGeometry(0.35 + rand() * 0.4, 0),
          rockMat
        );
        const angle = rand() * Math.PI * 2;
        const radius = 20 + rand() * 15;
        rock.position.set(Math.cos(angle) * radius, -0.04, Math.sin(angle) * radius);
        rock.scale.y = 0.55 + rand() * 0.7;
        rock.rotation.set(rand(), rand(), rand());
        boundary.add(rock);
      }

      const treeTrunkMat = new THREE_NS.MeshStandardMaterial({ color: 0x65462f, roughness: 0.9 });
      const treeLeafMat = new THREE_NS.MeshStandardMaterial({ color: 0x3f6f3a, roughness: 0.84 });
      for (let i = 0; i < 96; i += 1) {
        const angle = rand() * Math.PI * 2;
        const radius = 22 + rand() * 14;
        const tx = Math.cos(angle) * radius;
        const tz = Math.sin(angle) * radius;
        // Keep the center-forward view corridor open.
        if (tz > 7 && Math.abs(tx) < 13) continue;
        const tree = new THREE_NS.Group();
        const trunk = new THREE_NS.Mesh(new THREE_NS.CylinderGeometry(0.15, 0.2, 1.3, 7), treeTrunkMat);
        trunk.position.y = 0.42;
        tree.add(trunk);
        const crown = new THREE_NS.Mesh(new THREE_NS.SphereGeometry(0.65 + rand() * 0.25, 8, 7), treeLeafMat);
        crown.position.y = 1.42 + rand() * 0.1;
        tree.add(crown);
        tree.position.set(tx, -0.24, tz);
        tree.rotation.y = rand() * Math.PI;
        boundary.add(tree);
      }

      const shrubMat = new THREE_NS.MeshStandardMaterial({
        color: 0x5f7f49,
        roughness: 0.82,
        map: surfacePack.forestMap,
        bumpMap: surfacePack.forestBump,
        bumpScale: 0.1
      });
      for (let i = 0; i < 140; i += 1) {
        const angle = rand() * Math.PI * 2;
        const radius = 18 + rand() * 19;
        const sx = Math.cos(angle) * radius;
        const sz = Math.sin(angle) * radius;
        if (sz > 6 && Math.abs(sx) < 12) continue;
        const shrub = new THREE_NS.Mesh(
          new THREE_NS.SphereGeometry(0.24 + rand() * 0.34, 7, 6),
          shrubMat
        );
        shrub.position.set(sx, -0.16 + rand() * 0.09, sz);
        shrub.scale.y = 0.65 + rand() * 0.5;
        boundary.add(shrub);
      }

      sceneRef.add(boundary);
    }

    function createInteriorRoom(sceneRef) {
      const THREE_NS = window.THREE;
      const interior = new THREE_NS.Group();
      interior.position.set(44, -0.26, 0);

      const floor = new THREE_NS.Mesh(
        new THREE_NS.PlaneGeometry(8, 8),
        new THREE_NS.MeshStandardMaterial({ color: 0x9a6b48, roughness: 0.82 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      interior.add(floor);

      const wallMat = new THREE_NS.MeshStandardMaterial({ color: 0xf3e8cf, roughness: 0.84 });
      const wallBack = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(8, 2.8, 0.22), wallMat);
      wallBack.position.set(0, 1.4, -4);
      interior.add(wallBack);
      const wallLeft = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(0.22, 2.8, 8), wallMat);
      wallLeft.position.set(-4, 1.4, 0);
      interior.add(wallLeft);
      const wallRight = wallLeft.clone();
      wallRight.position.x = 4;
      interior.add(wallRight);
      const wallFrontL = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(2.65, 2.8, 0.22), wallMat);
      wallFrontL.position.set(-2.67, 1.4, 4);
      interior.add(wallFrontL);
      const wallFrontR = wallFrontL.clone();
      wallFrontR.position.x = 2.67;
      interior.add(wallFrontR);

      const roof = new THREE_NS.Mesh(
        new THREE_NS.PlaneGeometry(8, 8),
        new THREE_NS.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.9, side: THREE_NS.DoubleSide })
      );
      roof.rotation.x = Math.PI / 2;
      roof.position.y = 2.8;
      interior.add(roof);

      const roomDoor = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(1.25, 2.2, 0.08),
        new THREE_NS.MeshStandardMaterial({ color: 0x7c4a1f, roughness: 0.72 })
      );
      roomDoor.position.set(0, 1.1, 3.96);
      roomDoor.userData.interactableType = "interiorDoor";
      roomDoor.userData.interactableName = "离开房屋";
      interior.add(roomDoor);

      const bedBase = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(2.2, 0.35, 1.25),
        new THREE_NS.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.84 })
      );
      bedBase.position.set(-1.8, 0.2, -2.2);
      bedBase.castShadow = true;
      bedBase.receiveShadow = true;
      interior.add(bedBase);
      const mattress = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(2.06, 0.22, 1.1),
        new THREE_NS.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.46 })
      );
      mattress.position.set(-1.8, 0.45, -2.2);
      mattress.castShadow = true;
      interior.add(mattress);
      const pillow = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(0.62, 0.16, 0.42),
        new THREE_NS.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42 })
      );
      pillow.position.set(-2.45, 0.62, -2.2);
      interior.add(pillow);
      const quilt = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(1.32, 0.18, 1.04),
        new THREE_NS.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.56 })
      );
      quilt.position.set(-1.52, 0.6, -2.2);
      interior.add(quilt);
      const bedInteraction = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(2.25, 0.7, 1.35),
        new THREE_NS.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.03 })
      );
      bedInteraction.position.set(-1.8, 0.66, -2.2);
      bedInteraction.userData.interactableType = "bed";
      bedInteraction.userData.interactableName = "睡觉";
      interior.add(bedInteraction);

      const table = new THREE_NS.Mesh(
        new THREE_NS.BoxGeometry(0.85, 0.12, 0.55),
        new THREE_NS.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.82 })
      );
      table.position.set(2.1, 0.78, -2.25);
      interior.add(table);
      const tableLegGeo = new THREE_NS.BoxGeometry(0.08, 0.72, 0.08);
      for (let i = 0; i < 4; i += 1) {
        const leg = new THREE_NS.Mesh(
          tableLegGeo,
          new THREE_NS.MeshStandardMaterial({ color: 0x7c4a1f, roughness: 0.86 })
        );
        leg.position.set(1.78 + (i % 2) * 0.64, 0.38, -2.44 + (i > 1 ? 0.38 : 0));
        interior.add(leg);
      }

      const lamp = new THREE_NS.Mesh(
        new THREE_NS.SphereGeometry(0.13, 10, 10),
        new THREE_NS.MeshStandardMaterial({
          color: 0xfef3c7,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.5,
          roughness: 0.25
        })
      );
      lamp.position.set(0, 2.1, 0.1);
      interior.add(lamp);
      const lampLight = new THREE_NS.PointLight(0xfff2c5, 1.1, 8);
      lampLight.position.set(0, 2.1, 0.1);
      interior.add(lampLight);

      sceneRef.add(interior);
      return { bedTarget: bedInteraction, interiorDoor: roomDoor };
    }

    function createScenicDetails(sceneRef) {
      const THREE_NS = window.THREE;
      const decor = new THREE_NS.Group();
      const grassMat = new THREE_NS.MeshStandardMaterial({ color: 0x3f9a45, roughness: 0.9, side: THREE_NS.DoubleSide });
      const flowerColors = [0xfda4af, 0xfde68a, 0x93c5fd, 0xffffff];

      for (let i = 0; i < 180; i += 1) {
        const blade = new THREE_NS.Mesh(new THREE_NS.PlaneGeometry(0.08, 0.24), grassMat);
        const x = (Math.random() - 0.5) * 42;
        const z = (Math.random() - 0.5) * 42;
        if (Math.abs(x) < 9 && Math.abs(z) < 7) continue;
        blade.position.set(x, -0.14, z);
        blade.rotation.y = Math.random() * Math.PI;
        blade.rotation.x = -0.08 + Math.random() * 0.16;
        decor.add(blade);
      }

      for (let i = 0; i < 45; i += 1) {
        const stem = new THREE_NS.Mesh(
          new THREE_NS.CylinderGeometry(0.01, 0.012, 0.16, 6),
          new THREE_NS.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.85 })
        );
        const x = (Math.random() - 0.5) * 36;
        const z = (Math.random() - 0.5) * 36;
        if (Math.abs(x) < 8 && Math.abs(z) < 6) continue;
        stem.position.set(x, -0.18, z);
        decor.add(stem);

        const bloom = new THREE_NS.Mesh(
          new THREE_NS.SphereGeometry(0.045, 8, 6),
          new THREE_NS.MeshStandardMaterial({
            color: flowerColors[i % flowerColors.length],
            roughness: 0.45,
            emissive: flowerColors[i % flowerColors.length],
            emissiveIntensity: 0.08
          })
        );
        bloom.position.set(x, -0.08, z);
        decor.add(bloom);
      }

      sceneRef.add(decor);
    }

    function updatePlotMesh(plotMesh, plot, status, progress) {
      const THREE_NS = window.THREE;
      const base = plotMesh.userData.baseMesh;
      const topSoil = plotMesh.userData.topSoil;
      const wetOverlay = plotMesh.userData.wetOverlay;
      if (!base) return;

      if (status === "empty") {
        base.material.color.setHex(0x6e4a30);
        if (topSoil) topSoil.material.color.setHex(0x5a3c26);
      } else if (status === "ready") {
        base.material.color.setHex(0x815338);
        if (topSoil) topSoil.material.color.setHex(0x704930);
      } else {
        base.material.color.setHex(0x67462f);
        if (topSoil) topSoil.material.color.setHex(0x5d3d29);
      }
      if (plot.watered) {
        base.material.color.lerp(new THREE_NS.Color(0x4e6483), 0.25);
        if (topSoil) topSoil.material.color.lerp(new THREE_NS.Color(0x4b5d72), 0.33);
      }
      if (plot.fertilized) {
        base.material.color.lerp(new THREE_NS.Color(0x704d87), 0.22);
        if (topSoil) topSoil.material.color.lerp(new THREE_NS.Color(0x5f3b6f), 0.25);
      }
      if (wetOverlay && wetOverlay.material) {
        wetOverlay.material.opacity = plot.watered ? (plot.fertilized ? 0.26 : 0.18) : 0.03;
      }

      const cropHolder = plotMesh.userData.cropHolder;
      clearObject3D(cropHolder);
      if (status === "empty" || !plot.cropKey) return;

      const crop = CROPS[plot.cropKey];
      const colorHex = new THREE_NS.Color(crop.color).getHex();
      const cropModel = createCrop3D(plot.cropKey, colorHex);
      const mutationScale = plot.mutation === "giant" ? 1.2 : (plot.mutation === "tiny" ? 0.78 : 1);
      const growthScale = getGrowthScale(status, progress) * mutationScale;
      cropModel.scale.setScalar(growthScale);
      cropModel.position.y = 0.25;
      cropModel.rotation.y = (plot.id % 6) * 0.35;
      cropModel.traverse((node) => {
        if (node && node.isMesh) {
          node.castShadow = true;
          node.receiveShadow = true;
        }
      });
      cropHolder.add(cropModel);
    }

    function updateFarm3DVisuals(now = Date.now()) {
      if (!threeReady) return;
      state.plots.forEach((plot, idx) => {
        const mesh = plotMeshes[idx];
        if (!mesh) return;
        const { status, progress } = getPlotStatus(plot, now);
        updatePlotMesh(mesh, plot, status, progress);
      });
    }

    function updateMovement(delta) {
      const moveSpeed = (keysPressed.ShiftLeft || keysPressed.ShiftRight ? 8.2 : 5.6) * delta;
      const forwardX = Math.sin(cameraYaw);
      const forwardZ = Math.cos(cameraYaw);
      const rightX = Math.cos(cameraYaw);
      const rightZ = -Math.sin(cameraYaw);

      if (keysPressed.KeyW) {
        player.x += forwardX * moveSpeed;
        player.z += forwardZ * moveSpeed;
      }
      if (keysPressed.KeyS) {
        player.x -= forwardX * moveSpeed;
        player.z -= forwardZ * moveSpeed;
      }
      if (keysPressed.KeyA) {
        player.x += rightX * moveSpeed;
        player.z += rightZ * moveSpeed;
      }
      if (keysPressed.KeyD) {
        player.x -= rightX * moveSpeed;
        player.z -= rightZ * moveSpeed;
      }

      if (keysPressed.Space && player.grounded) {
        player.vy = 5.4;
        player.grounded = false;
      }
      player.vy -= 13.2 * delta;
      player.y += player.vy * delta;
      if (player.y <= PLAYER_EYE_HEIGHT) {
        player.y = PLAYER_EYE_HEIGHT;
        player.vy = 0;
        player.grounded = true;
      }

      const bounds = player.inInterior ? INDOOR_BOUNDS : OUTDOOR_BOUNDS;
      player.x = Math.max(bounds.xMin, Math.min(bounds.xMax, player.x));
      player.z = Math.max(bounds.zMin, Math.min(bounds.zMax, player.z));
    }

    function updateCamera() {
      const cosPitch = Math.cos(cameraPitch);
      const targetX = player.x + Math.sin(cameraYaw) * cosPitch;
      const targetY = player.y + Math.sin(cameraPitch);
      const targetZ = player.z + Math.cos(cameraYaw) * cosPitch;
      camera.position.set(player.x, player.y, player.z);
      camera.lookAt(targetX, targetY, targetZ);
    }

    function findPlotIdFromObject(object) {
      let current = object;
      while (current) {
        if (current.userData && current.userData.plotId) return current.userData.plotId;
        current = current.parent;
      }
      return null;
    }

    function findInteractableFromObject(object) {
      let current = object;
      while (current) {
        if (current.userData && current.userData.interactableType) return current;
        current = current.parent;
      }
      return null;
    }

    function highlightActivePlot(plotId) {
      plotMeshes.forEach((mesh) => {
        const base = mesh.userData.baseMesh;
        if (!base || !base.material) return;
        const active = mesh.userData.plotId === plotId;
        base.material.emissive = base.material.emissive || new window.THREE.Color(0x000000);
        base.material.emissive.setHex(active ? 0x2a8f4a : 0x000000);
        base.material.emissiveIntensity = active ? 0.45 : 0;
      });
    }

    function highlightInteractable(target) {
      interactableTargets.forEach((mesh) => {
        if (!mesh || !mesh.material || !("emissive" in mesh.material)) return;
        const active = target === mesh;
        if (!mesh.userData.baseEmissive) {
          mesh.userData.baseEmissive = mesh.material.emissive ? mesh.material.emissive.clone() : new window.THREE.Color(0x000000);
          mesh.userData.baseEmissiveIntensity = typeof mesh.material.emissiveIntensity === "number" ? mesh.material.emissiveIntensity : 0;
        }
        mesh.material.emissive.copy(mesh.userData.baseEmissive);
        mesh.material.emissiveIntensity = mesh.userData.baseEmissiveIntensity + (active ? 0.45 : 0);
      });
    }

    function showSleepOverlay() {
      const overlay = document.getElementById("sleepOverlay");
      if (!overlay) return;
      overlay.classList.add("active");
      playSfx("sleep");
      setTimeout(() => {
        overlay.classList.remove("active");
        if (typeof sleepUntilNextDay === "function") sleepUntilNextDay();
      }, 1900);
    }

    function enterHouse() {
      if (player.inInterior) return;
      player.inInterior = true;
      player.x = ROOM_SPAWN_POINT.x;
      player.z = ROOM_SPAWN_POINT.z;
      player.y = PLAYER_EYE_HEIGHT;
      player.vy = 0;
      cameraYaw = ROOM_SPAWN_POINT.yaw;
      updateCamera();
      playSfx("door");
    }

    function leaveHouse() {
      if (!player.inInterior) return;
      player.inInterior = false;
      player.x = HOUSE_ENTRY_POINT.x;
      player.z = HOUSE_ENTRY_POINT.z;
      player.y = PLAYER_EYE_HEIGHT;
      player.vy = 0;
      cameraYaw = HOUSE_ENTRY_POINT.yaw;
      updateCamera();
      playSfx("door");
    }

    function interactWithActiveTarget() {
      if (activeInteractable) {
        const type = activeInteractable.userData.interactableType;
        if (type === "houseDoor") {
          enterHouse();
          return;
        }
        if (type === "interiorDoor") {
          leaveHouse();
          return;
        }
        if (type === "bed") {
          showSleepOverlay();
          return;
        }
      }
      if (activePlotId && !player.inInterior) {
        onPlotClick(activePlotId);
      }
    }

    function updateAimTarget() {
      if (!threeReady || !raycaster) return;
      const THREE_NS = window.THREE;
      raycaster.setFromCamera(new THREE_NS.Vector2(0, 0), camera);
      const targets = player.inInterior ? interactableTargets : plotMeshes.concat(interactableTargets);
      const intersects = raycaster.intersectObjects(targets, true);
      activePlotId = null;
      activeInteractable = null;
      const hit = intersects.find((item) => findInteractableFromObject(item.object) || findPlotIdFromObject(item.object));
      if (hit) {
        const interactable = findInteractableFromObject(hit.object);
        if (interactable) {
          activeInteractable = interactable;
        } else if (!player.inInterior) {
          activePlotId = findPlotIdFromObject(hit.object);
        }
      }
      highlightActivePlot(activePlotId);
      highlightInteractable(activeInteractable);
    }

    function interactWithActivePlot() {
      interactWithActiveTarget();
    }

    function animate3D() {
      if (!threeReady) return;
      const now = performance.now();
      const delta = Math.min(0.032, (now - clock.last) / 1000);
      clock.last = now;
      updateMovement(delta);
      updateCamera();
      updateAimTarget();
      renderer.render(scene, camera);
      requestAnimationFrame(animate3D);
    }

    function initFarm3D() {
      const farmWrap = document.getElementById("farm");
      ensureThreeLoaded().then(() => {
        const THREE_NS = window.THREE;
        scene = new THREE_NS.Scene();
        scene.background = new THREE_NS.Color(0xb9dcff);
        camera = new THREE_NS.PerspectiveCamera(60, farmWrap.clientWidth / farmWrap.clientHeight, 0.1, 300);
        renderer = new THREE_NS.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE_NS.PCFSoftShadowMap;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.2));
        renderer.setSize(farmWrap.clientWidth, farmWrap.clientHeight);
        if ("outputColorSpace" in renderer && THREE_NS.SRGBColorSpace) {
          renderer.outputColorSpace = THREE_NS.SRGBColorSpace;
        }
        renderer.toneMapping = THREE_NS.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        if ("useLegacyLights" in renderer) {
          renderer.useLegacyLights = false;
        }
        farmWrap.innerHTML = "";
        farmWrap.appendChild(renderer.domElement);
        raycaster = new THREE_NS.Raycaster();

        hemiLightRef = new THREE_NS.HemisphereLight(0xe0f2ff, 0x4a3728, 1.18);
        scene.add(hemiLightRef);
        dirLightRef = new THREE_NS.DirectionalLight(0xfff4dc, 1.38);
        dirLightRef.position.set(12, 15, 8);
        dirLightRef.castShadow = true;
        dirLightRef.shadow.mapSize.width = 3072;
        dirLightRef.shadow.mapSize.height = 3072;
        dirLightRef.shadow.camera.near = 1;
        dirLightRef.shadow.camera.far = 52;
        dirLightRef.shadow.camera.left = -18;
        dirLightRef.shadow.camera.right = 18;
        dirLightRef.shadow.camera.top = 18;
        dirLightRef.shadow.camera.bottom = -18;
        scene.add(dirLightRef);
        const surfacePack = getWorldSurfacePack(THREE_NS);

        const ground = new THREE_NS.Mesh(
          new THREE_NS.PlaneGeometry(48, 48),
          new THREE_NS.MeshStandardMaterial({
            color: 0xbad9a8,
            roughness: 0.88,
            metalness: 0.02,
            map: surfacePack.grassMap,
            bumpMap: surfacePack.grassBump,
            bumpScale: 0.28
          })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.26;
        ground.receiveShadow = true;
        scene.add(ground);

        skyDomeRef = new THREE_NS.Mesh(
          new THREE_NS.SphereGeometry(78, 40, 28),
          new THREE_NS.MeshBasicMaterial({ color: 0xcfeeff, side: THREE_NS.BackSide, fog: false })
        );
        scene.add(skyDomeRef);
        const villageRefs = createVillageDecor(scene);
        createScenicDetails(scene);
        createBoundaryScenery(scene);
        const interiorRefs = createInteriorRoom(scene);
        interactableTargets = [villageRefs.houseDoor, interiorRefs.interiorDoor, interiorRefs.bedTarget];

        plotMeshes = [];
        state.plots.forEach((plot) => {
          const pos = getPlotWorldPos(plot.id);
          const plotGroup = new THREE_NS.Group();
          plotGroup.position.set(pos.x, 0, pos.z);

          const baseMesh = new THREE_NS.Mesh(
            new THREE_NS.BoxGeometry(2.15, 0.45, 2.15),
            new THREE_NS.MeshStandardMaterial({ color: 0x6e4a30, roughness: 0.88 })
          );
          baseMesh.position.y = 0;
          baseMesh.castShadow = true;
          baseMesh.receiveShadow = true;
          plotGroup.add(baseMesh);

          const topSoil = new THREE_NS.Mesh(
            new THREE_NS.BoxGeometry(1.9, 0.06, 1.9),
            new THREE_NS.MeshStandardMaterial({ color: 0x5a3c26, roughness: 0.86 })
          );
          topSoil.position.y = 0.24;
          topSoil.receiveShadow = true;
          plotGroup.add(topSoil);

          for (let i = 0; i < 4; i += 1) {
            const furrow = new THREE_NS.Mesh(
              new THREE_NS.BoxGeometry(0.22, 0.02, 1.7),
              new THREE_NS.MeshStandardMaterial({ color: 0x4a2f1f, roughness: 0.92 })
            );
            furrow.position.set(-0.63 + i * 0.42, 0.265, 0);
            furrow.receiveShadow = true;
            plotGroup.add(furrow);
          }

          const wetOverlay = new THREE_NS.Mesh(
            new THREE_NS.PlaneGeometry(1.68, 1.68),
            new THREE_NS.MeshStandardMaterial({
              color: 0x7dd3fc,
              transparent: true,
              opacity: 0.03,
              roughness: 0.2,
              metalness: 0.05
            })
          );
          wetOverlay.rotation.x = -Math.PI / 2;
          wetOverlay.position.y = 0.273;
          plotGroup.add(wetOverlay);

          for (let i = 0; i < 3; i += 1) {
            const pebble = new THREE_NS.Mesh(
              new THREE_NS.DodecahedronGeometry(0.045 + Math.random() * 0.018, 0),
              new THREE_NS.MeshStandardMaterial({ color: 0x8f8579, roughness: 0.95 })
            );
            pebble.position.set(-0.6 + Math.random() * 1.2, 0.28, -0.55 + Math.random() * 1.1);
            plotGroup.add(pebble);
          }

          const cropHolder = new THREE_NS.Group();
          plotGroup.add(cropHolder);

          plotGroup.userData.plotId = plot.id;
          plotGroup.userData.baseMesh = baseMesh;
          plotGroup.userData.topSoil = topSoil;
          plotGroup.userData.wetOverlay = wetOverlay;
          plotGroup.userData.cropHolder = cropHolder;
          scene.add(plotGroup);
          plotMeshes.push(plotGroup);
        });

        renderer.domElement.addEventListener("contextmenu", (event) => event.preventDefault());
        renderer.domElement.addEventListener("pointerdown", (event) => {
          if (!pointerLocked) {
            renderer.domElement.requestPointerLock();
            return;
          }
          if (event.button === 0) {
            interactWithActivePlot();
            return;
          }
          if (event.button === 2) {
            toggleShovelMode();
          }
        });
        renderer.domElement.addEventListener("click", () => {
          if (!pointerLocked) renderer.domElement.requestPointerLock();
        });
        document.addEventListener("pointerlockchange", () => {
          pointerLocked = document.pointerLockElement === renderer.domElement;
          farmWrap.classList.toggle("locked", pointerLocked);
        });
        document.addEventListener("mousemove", (event) => {
          if (!pointerLocked) return;
          cameraYaw -= event.movementX * 0.0022;
          cameraPitch -= event.movementY * 0.0018;
          cameraPitch = Math.max(-1.25, Math.min(1.25, cameraPitch));
        });

        window.addEventListener("resize", () => {
          if (!renderer || !camera) return;
          const width = farmWrap.clientWidth;
          const height = farmWrap.clientHeight;
          if (!width || !height) return;
          renderer.setSize(width, height);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        });
        window.addEventListener("keydown", (event) => {
          if (event.code === "Space") event.preventDefault();
          keysPressed[event.code] = true;
          if (event.repeat) return;
          const cropMap = {
            Digit1: "carrot",
            Digit2: "tomato",
            Digit3: "corn",
            Digit4: "cabbage",
            Digit5: "strawberry"
          };
          if (cropMap[event.code]) {
            state.selectedCrop = cropMap[event.code];
            saveState();
            render();
            return;
          }
          if (event.code === "KeyQ") {
            toggleShovelMode();
            return;
          }
          if (event.code === "KeyZ") {
            bulkPlant();
            return;
          }
          if (event.code === "KeyX") {
            bulkWater();
            return;
          }
          if (event.code === "KeyC") {
            bulkFertilize();
            return;
          }
          if (event.code === "KeyV") {
            bulkShovel();
            return;
          }
          if (event.code === "KeyB") {
            bulkHarvest();
            return;
          }
          if (event.code === "KeyU") {
            levelUp();
            return;
          }
          if (event.code === "KeyM") {
            toggleMusic();
            return;
          }
          if (event.code === "KeyN") {
            toggleSfx();
            return;
          }
          if (event.code === "KeyR") {
            resetSave();
            return;
          }
          if (event.code === "KeyE") {
            interactWithActiveTarget();
          }
        });
        window.addEventListener("keyup", (event) => {
          keysPressed[event.code] = false;
        });

        threeReady = true;
        updateFarm3DVisuals();
        updateCamera();
        animate3D();
      }).catch(() => {
        farmWrap.innerHTML = '<div style="padding:16px;color:#991b1b;">3D 引擎加载失败，请检查网络后刷新。</div>';
      });
    }
