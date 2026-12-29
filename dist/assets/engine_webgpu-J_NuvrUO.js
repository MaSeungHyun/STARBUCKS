/* @ts-self-types="./engine_webgpu.d.ts" */

/**
 * 씬에 놓는 효과의 종류 (`effectSet`).
 * @enum {0 | 1 | 2 | 3 | 4}
 */
export const EffectKind = Object.freeze({
    Line: 0, "0": "Line",
    Trail: 1, "1": "Trail",
    Particles: 2, "2": "Particles",
    Text: 3, "3": "Text",
    Decal: 4, "4": "Decal",
});

export class Engine {
    static __wrap(ptr) {
        const obj = Object.create(Engine.prototype);
        obj.__wbg_ptr = ptr;
        EngineFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        EngineFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_engine_free(ptr, 0);
    }
    /**
     * 같은 씬을 다른 시점으로 보여 줄 뷰포트를 더한다. 번호를 돌려주며, 할 수 없는 백엔드(WebGL)면 0이다.
     * @param {HTMLCanvasElement} canvas
     * @returns {number}
     */
    addView(canvas) {
        const ret = wasm.engine_addView(this.__wbg_ptr, canvas);
        return ret >>> 0;
    }
    /**
     * 시점이 바뀌는 중이면 `seconds`만큼 진행시킨다. 아직 더 진행해야 하면 `true`.
     * @param {number} seconds
     * @returns {boolean}
     */
    advanceView(seconds) {
        const ret = wasm.engine_advanceView(this.__wbg_ptr, seconds);
        return ret !== 0;
    }
    /**
     * 카메라 엔티티를 지금 화면을 보고 있는 자리와 방향으로 옮긴다. 시야각은 그대로다.
     * @param {number} id
     * @returns {boolean}
     */
    alignToView(id) {
        const ret = wasm.engine_alignToView(this.__wbg_ptr, id);
        return ret !== 0;
    }
    /**
     * 클립의 시간을 흘린다. 다음 프레임에도 움직일 것이 있으면 `true`.
     * @param {number} seconds
     * @returns {boolean}
     */
    animatorAdvance(seconds) {
        const ret = wasm.engine_animatorAdvance(this.__wbg_ptr, seconds);
        return ret !== 0;
    }
    /**
     * @param {string} name
     * @param {number} duration
     */
    animatorClip(name, duration) {
        const val2 = +duration;
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.engine_animatorClip(this.__wbg_ptr, ptr0, len0, val2);
    }
    /**
     * @param {number} id
     */
    animatorCommit(id) {
        wasm.engine_animatorCommit(this.__wbg_ptr, id);
    }
    /**
     * 지금 자세로 멈춘다.
     * @param {number} id
     */
    animatorPause(id) {
        wasm.engine_animatorPause(this.__wbg_ptr, id);
    }
    /**
     * 클립을 튼다. 이름이 비어 있으면 처음 클립이다. 그런 클립이 없으면 `false`.
     * @param {number} id
     * @param {string} clip
     * @param {boolean | null} [looped]
     * @returns {boolean}
     */
    animatorPlay(id, clip, looped) {
        const val2 = +id;
        const ptr0 = passStringToWasm0(clip, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_animatorPlay(this.__wbg_ptr, val2, ptr0, len0, isLikeNone(looped) ? 0xFFFFFF : looped ? 1 : 0);
        return ret !== 0;
    }
    /**
     * 런타임이 아닐 때 클립의 한 순간을 보여 준다. `animatorRun(false)`로 끝낸다. 그런 클립이 없으면 `false`.
     * @param {number} id
     * @param {string} clip
     * @param {number} time
     * @returns {boolean}
     */
    animatorPreview(id, clip, time) {
        const val2 = +id;
        const val3 = +time;
        const ptr0 = passStringToWasm0(clip, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_animatorPreview(this.__wbg_ptr, val2, ptr0, len0, val3);
        return ret !== 0;
    }
    /**
     * @param {number} id
     */
    animatorRemove(id) {
        wasm.engine_animatorRemove(this.__wbg_ptr, id);
    }
    /**
     * 런타임을 시작하거나 끝낸다. 끝내면 시작하기 전의 자세로 돌아간다 (미리보기도 끝난다).
     * 시작할 때 틀 클립이 없던 엔티티들을 돌려준다.
     * @param {boolean} running
     * @returns {Uint32Array}
     */
    animatorRun(running) {
        const ret = wasm.engine_animatorRun(this.__wbg_ptr, running);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @param {string} play
     * @param {boolean} autoplay
     * @param {boolean} looped
     * @param {number} speed
     * @param {number} blend
     */
    animatorSet(play, autoplay, looped, speed, blend) {
        const val2 = +autoplay;
        const val3 = +looped;
        const val4 = +speed;
        const val5 = +blend;
        const ptr0 = passStringToWasm0(play, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.engine_animatorSet(this.__wbg_ptr, ptr0, len0, val2, val3, val4, val5);
    }
    /**
     * @param {number} id
     * @param {number} speed
     */
    animatorSpeed(id, speed) {
        wasm.engine_animatorSpeed(this.__wbg_ptr, id, speed);
    }
    /**
     * 마지막에 넘긴 클립에 트랙을 더한다. `property`는 0: 위치, 1: 회전, 2: 스케일.
     * `keys`는 키마다 5개: 시간, 값 xyz, 다음 키까지의 방식(0: 일정하게, 1: 부드럽게, 2: 그대로).
     * @param {string[]} path
     * @param {number} property
     * @param {Float32Array | number[]} keys
     */
    animatorTrack(path, property, keys) {
        const val3 = +property;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayJsValueToWasm0(path, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF32ToWasm0(keys, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 4, 4); }
            if (ptr0) { wasm.__externref_drop_slice(ptr0, len0); wasm.__wbindgen_free(ptr0, len0 * 4, 4); }
            throw e;
        }
        wasm.engine_animatorTrack(this.__wbg_ptr, ptr0, len0, val3, ptr1, len1);
    }
    /**
     * 사용 중인 그래픽 백엔드 이름.
     * @returns {string}
     */
    get backend() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.engine_backend(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * 이제부터의 화면 조작(`orbit`, `pan`, `look`, `fly`, `zoom`)이 시점으로 보고 있는 카메라 엔티티를 움직이게 한다.
     * 화면 가운데에 보이는 것을 중심으로 돈다. 시점을 바꾸거나 `endSteer`를 부르면 끝난다.
     * @returns {boolean}
     */
    beginSteer() {
        const ret = wasm.engine_beginSteer(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * 화면의 사각형 안에 중심이 들어오는 엔티티들의 번호. 좌표는 `pick`과 같고, 두 점은 마주 보는 모서리다.
     * @param {number} x0
     * @param {number} y0
     * @param {number} x1
     * @param {number} y1
     * @returns {Uint32Array}
     */
    boxSelect(x0, y0, x1, y1) {
        const ret = wasm.engine_boxSelect(this.__wbg_ptr, x0, y0, x1, y1);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 바로 아래 자식들. 복제한 것은 원본과 순서가 같다.
     * @param {number} id
     * @returns {Uint32Array}
     */
    childIds(id) {
        const ret = wasm.engine_childIds(this.__wbg_ptr, id);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 환경 맵을 없앤다.
     */
    clearSky() {
        wasm.engine_clearSky(this.__wbg_ptr);
    }
    /**
     * 씬을 비운다. 지운 것을 보관하지 않으므로 되살릴 수 없다.
     */
    clear() {
        wasm.engine_clear(this.__wbg_ptr);
    }
    /**
     * 조작을 받고 있지 않은 뷰포트의 시점을, 지금 조작을 받는 것과 같게 한다.
     * @param {number} view
     */
    copyView(view) {
        wasm.engine_copyView(this.__wbg_ptr, view);
    }
    /**
     * `canvas`에 그리는 엔진을 만든다. `width`/`height`는 물리 픽셀 단위.
     * @param {HTMLCanvasElement} canvas
     * @param {number} width
     * @param {number} height
     * @returns {Promise<Engine>}
     */
    static create(canvas, width, height) {
        const ret = wasm.engine_create(canvas, width, height);
        return ret;
    }
    /**
     * 회전 조작 중이라면 지금까지 돌린 각도 (도). 아니면 NaN. 마지막으로 그린 프레임 기준이다.
     * @returns {number}
     */
    get dragAngle() {
        const ret = wasm.engine_dragAngle(this.__wbg_ptr);
        return ret;
    }
    /**
     * 각도 표시를 놓을 화면 위치의 가로 성분 (0~1). 부채꼴이 끝나는 쪽, 곧 지금 돌리고 있는 쪽의 바깥이다.
     * @returns {number}
     */
    get dragLabelX() {
        const ret = wasm.engine_dragLabelX(this.__wbg_ptr);
        return ret;
    }
    /**
     * 각도 표시를 놓을 화면 위치의 세로 성분 (0~1, 위가 0).
     * @returns {number}
     */
    get dragLabelY() {
        const ret = wasm.engine_dragLabelY(this.__wbg_ptr);
        return ret;
    }
    /**
     * 마지막으로 그린 프레임에서 씬을 그리는 데 쓴 드로우 콜 수.
     * @returns {number}
     */
    get drawCalls() {
        const ret = wasm.engine_drawCalls(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * 엔티티와 그 자손들을 복제하고 새 번호를 돌려준다. 같은 부모 아래에 놓인다.
     * 메시와 머티리얼은 원본과 공유하므로 GPU 자원이 늘지 않고 한 번에 그려진다.
     * @param {number} id
     * @returns {number | undefined}
     */
    duplicate(id) {
        const ret = wasm.engine_duplicate(this.__wbg_ptr, id);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * 파티클과 궤적의 시간을 흘린다. 다음 프레임에도 움직일 것이 있으면 `true`.
     * @param {number} seconds
     * @returns {boolean}
     */
    effectAdvance(seconds) {
        const ret = wasm.engine_effectAdvance(this.__wbg_ptr, seconds);
        return ret !== 0;
    }
    /**
     * 런타임이 아닐 때 파티클을 움직여 보일 엔티티들.
     * @param {Uint32Array | number[]} ids
     */
    effectPreview(ids) {
        const ptr0 = passArray32ToWasm0(ids, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.engine_effectPreview(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} id
     * @param {number} slot
     */
    effectRemove(id, slot) {
        wasm.engine_effectRemove(this.__wbg_ptr, id, slot);
    }
    /**
     * 런타임을 시작하거나 끝낸다. 런타임에는 모든 파티클과 궤적이 처음부터 나온다.
     * @param {boolean} running
     */
    effectRun(running) {
        wasm.engine_effectRun(this.__wbg_ptr, running);
    }
    /**
     * 엔티티의 `slot`번째 효과를 정한다. `values`는 종류마다 정해진 순서의 숫자이고(`EditorEngine.ts`의
     * `effectValues`), 색은 sRGB다. `texture`가 0이면 그림이 없다. 값이 모자라면 `false`.
     * @param {number} id
     * @param {number} slot
     * @param {EffectKind} kind
     * @param {Float32Array | number[]} values
     * @param {number} texture
     * @returns {boolean}
     */
    effectSet(id, slot, kind, values, texture) {
        const val2 = +id;
        const val3 = +slot;
        const val4 = +kind;
        const val5 = +texture;
        const ptr0 = passArrayF32ToWasm0(values, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_effectSet(this.__wbg_ptr, val2, val3, val4, ptr0, len0, val5);
        return ret !== 0;
    }
    endSteer() {
        wasm.engine_endSteer(this.__wbg_ptr);
    }
    /**
     * @returns {number}
     */
    get entityCount() {
        const ret = wasm.engine_entityCount(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * 씬에 있는 순서대로의 엔티티 번호.
     * @returns {Uint32Array}
     */
    entityIds() {
        const ret = wasm.engine_entityIds(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 엔티티를 대표하는 종류: 그리는 메시가 있으면 그 도형, 없으면 빛, 카메라, 아무것도 없으면 `Empty`.
     * @param {number} id
     * @returns {EntityType | undefined}
     */
    entityType(id) {
        const ret = wasm.engine_entityType(this.__wbg_ptr, id);
        return ret === 20 ? undefined : ret;
    }
    /**
     * `entityIds`와 같은 순서로, 각 엔티티의 표시·잠금 상태를 비트로 담은 값.
     * 1: 자신이 보임, 2: 자신이 잠김, 4: 조상까지 따져 실제로 보임, 8: 조상까지 따져 실제로 잠김,
     * 가진 컴포넌트 — 16: 메시, 32: 빛, 64: 카메라.
     * @returns {Uint8Array}
     */
    flags() {
        const ret = wasm.engine_flags(this.__wbg_ptr);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * 에디터 카메라를 보는 방향 기준으로 움직인다 (월드 단위): 화면 오른쪽, 월드의 위, 보는 쪽.
     * @param {number} right
     * @param {number} up
     * @param {number} forward
     */
    fly(right, up, forward) {
        wasm.engine_fly(this.__wbg_ptr, right, up, forward);
    }
    /**
     * 에디터 카메라를 (`x`, `y`, `z`)를 가운데 두고 `points`가 모두 화면에 들어오는 곳으로 옮긴다.
     * `points`는 가운데에서 잰 자리를 3개씩 늘어놓은 것이다.
     * @param {number} x
     * @param {number} y
     * @param {number} z
     * @param {Float32Array | number[]} points
     * @param {number} aspect
     */
    focusPoints(x, y, z, points, aspect) {
        const val2 = +x;
        const val3 = +y;
        const val4 = +z;
        const val5 = +aspect;
        const ptr0 = passArrayF32ToWasm0(points, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.engine_focusPoints(this.__wbg_ptr, val2, val3, val4, ptr0, len0, val5);
    }
    /**
     * 선택한 엔티티가 화면에 차도록 에디터 카메라를 맞춘다. 선택이 없으면 아무것도 하지 않는다.
     */
    focusSelected() {
        wasm.engine_focusSelected(this.__wbg_ptr);
    }
    /**
     * 지운 엔티티의 보관분을 버린다. 더는 되살릴 일이 없을 때 부른다.
     * @param {number} id
     */
    forget(id) {
        wasm.engine_forget(this.__wbg_ptr, id);
    }
    /**
     * 지금까지 실제로 그린 프레임 수.
     * @returns {number}
     */
    get frameCount() {
        const ret = wasm.engine_frameCount(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * 모델이 열리기 전에 대신 보일 상자의 크기 (`modelBounds`의 값). 비우면 없앤다.
     * @param {Float32Array | number[]} bounds
     */
    ghostBox(bounds) {
        const ptr0 = passArrayF32ToWasm0(bounds, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.engine_ghostBox(this.__wbg_ptr, ptr0, len0);
    }
    ghostHide() {
        wasm.engine_ghostHide(this.__wbg_ptr);
    }
    /**
     * 화면의 한 점이 가리키는 바닥에 고스트를 올려놓고, 모델의 원점이 놓인 자리를 돌려준다.
     * 놓을 자리가 없거나(`placePoint`) 크기를 아직 모르면 감추고 `undefined`.
     * @param {number} x
     * @param {number} y
     * @returns {Float32Array | undefined}
     */
    ghostPlace(x, y) {
        const ret = wasm.engine_ghostPlace(this.__wbg_ptr, x, y);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        }
        return v1;
    }
    /**
     * 그 자리에 잡을 수 있는 기즈모 손잡이가 있는가. 좌표는 `pick`과 같고 아무것도 바꾸지 않는다.
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    gizmoAt(x, y) {
        const ret = wasm.engine_gizmoAt(this.__wbg_ptr, x, y);
        return ret !== 0;
    }
    /**
     * 화면의 한 점에서 기즈모 손잡이를 잡는다. 잡았으면 `true`이고,
     * 이후 `gizmoDrag`로 끌다가 `gizmoEnd`로 놓는다. 좌표는 `pick`과 같다.
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    gizmoBegin(x, y) {
        const ret = wasm.engine_gizmoBegin(this.__wbg_ptr, x, y);
        return ret !== 0;
    }
    /**
     * @param {number} x
     * @param {number} y
     */
    gizmoDrag(x, y) {
        wasm.engine_gizmoDrag(this.__wbg_ptr, x, y);
    }
    gizmoEnd() {
        wasm.engine_gizmoEnd(this.__wbg_ptr);
    }
    /**
     * 마우스가 화면의 한 점에 있을 때 그 아래의 기즈모 손잡이를 강조한다. 강조가 바뀌었으면 `true`
     * (다시 그려야 한다). 마우스가 뷰포트를 벗어났으면 음수 좌표를 준다. 좌표는 `pick`과 같다.
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    gizmoHover(x, y) {
        const ret = wasm.engine_gizmoHover(this.__wbg_ptr, x, y);
        return ret !== 0;
    }
    /**
     * GLB 파일을 읽기 시작한다. `object`(glTF 노드 번호)를 주면 그 오브젝트 하나만 가져온다. 파일에 든 이미지의 수를 돌려준다.
     * @param {Uint8Array | number[]} bytes
     * @param {number | null} [object]
     * @returns {number}
     */
    importBegin(bytes, object) {
        const val2 = +(isLikeNone(object) ? Number.MAX_SAFE_INTEGER : (object) >>> 0);
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_importBegin(this.__wbg_ptr, ptr0, len0, val2);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * 가져오기를 그만둔다 (이미지 디코딩에 실패한 경우 등).
     */
    importCancel() {
        wasm.engine_importCancel(this.__wbg_ptr);
    }
    /**
     * 가져오기를 마치고 엔티티들을 만든다. 전체를 묶는 최상위 엔티티의 번호를 돌려준다.
     * 결과의 요약은 `importSummary`로 읽는다.
     * @param {string} name
     * @returns {number}
     */
    importFinish(name) {
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_importFinish(this.__wbg_ptr, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * `index`번째 이미지의 인코딩된 바이트 (PNG, JPEG 등). 디코딩할 필요가 없는 이미지면 `undefined`.
     * @param {number} index
     * @returns {Uint8Array | undefined}
     */
    importImageBytes(index) {
        const ret = wasm.engine_importImageBytes(this.__wbg_ptr, index);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * `index`번째 이미지의 MIME 형식 (예: "image/png").
     * @param {number} index
     * @returns {string | undefined}
     */
    importImageMime(index) {
        const ret = wasm.engine_importImageMime(this.__wbg_ptr, index);
        let v1;
        if (ret[0] !== 0) {
            v1 = getStringFromWasm0(ret[0], ret[1]);
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * 디코딩한 픽셀(행 순서의 8비트 RGBA)을 넘긴다. 밉맵은 엔진이 만든다.
     * @param {number} index
     * @param {number} width
     * @param {number} height
     * @param {Uint8Array | number[]} rgba
     * @returns {boolean}
     */
    importImagePixels(index, width, height, rgba) {
        const val2 = +index;
        const val3 = +width;
        const val4 = +height;
        const ptr0 = passArray8ToWasm0(rgba, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_importImagePixels(this.__wbg_ptr, val2, val3, val4, ptr0, len0);
        return ret !== 0;
    }
    /**
     * 마지막 가져오기의 요약 5개: 만든 엔티티 수, 새로 올린 메시, 다시 쓴 메시, 새로 올린 텍스처, 다시 쓴 텍스처.
     * @returns {Uint32Array}
     */
    importSummary() {
        const ret = wasm.engine_importSummary(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 엔티티와 그 자손들의 메시를 모두 감싸는 상자 (로컬 공간의 최소 xyz, 최대 xyz). 메시가 없으면 `undefined`.
     * @param {number} id
     * @returns {Float32Array | undefined}
     */
    localBounds(id) {
        const ret = wasm.engine_localBounds(this.__wbg_ptr, id);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        }
        return v1;
    }
    /**
     * 에디터 카메라의 위치는 그대로 두고 보는 방향만 돌린다 (라디안. 부호는 `orbit`과 같다).
     * @param {number} delta_yaw
     * @param {number} delta_pitch
     */
    look(delta_yaw, delta_pitch) {
        wasm.engine_look(this.__wbg_ptr, delta_yaw, delta_pitch);
    }
    /**
     * 고칠 수 있는 머티리얼을 만들고 번호를 돌려준다.
     * @returns {number}
     */
    materialCreate() {
        const ret = wasm.engine_materialCreate(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * 머티리얼을 내려놓는다. 이것을 입힌 엔티티가 없을 때 부른다.
     * @param {number} id
     */
    materialRelease(id) {
        wasm.engine_materialRelease(this.__wbg_ptr, id);
    }
    /**
     * 머티리얼의 내용을 통째로 바꾼다.
     * `values` 14개: 불투명도, 투명 방식(0: 불투명, 1: 오려내기, 2: 비침), 오려내는 기준, 그리는 면(음수: 자동, 0: 한쪽, 1: 양쪽),
     * 텍스처를 되풀이하는 횟수 uv, 옮기는 양 uv, 노멀 세기, 가림 세기, 발광색 rgb(sRGB), 발광 세기.
     * `textures` 6개: 기본 색, 노멀, 금속성, 거칠기, 가림, 발광 텍스처의 번호 (없으면 0).
     * @param {number} id
     * @param {Float32Array | number[]} values
     * @param {Uint32Array | number[]} textures
     */
    materialSet(id, values, textures) {
        const val3 = +id;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF32ToWasm0(values, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArray32ToWasm0(textures, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 4, 4); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 4, 4); }
            throw e;
        }
        wasm.engine_materialSet(this.__wbg_ptr, val3, ptr0, len0, ptr1, len1);
    }
    /**
     * 선택한 엔티티를 마우스 움직임만으로 이동·회전·스케일하기 시작한다. `x`, `y`는 지금의 마우스 위치.
     * 이후 `modalMove`로 따라가다가 `modalEnd`로 끝낸다. 시작했으면 `true`.
     * @param {GizmoKind} kind
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    modalBegin(kind, x, y) {
        const ret = wasm.engine_modalBegin(this.__wbg_ptr, kind, x, y);
        return ret !== 0;
    }
    /**
     * 조작을 끝낸다. `confirm`이 거짓이면 처음 값으로 되돌린다.
     * @param {boolean} confirm
     */
    modalEnd(confirm) {
        wasm.engine_modalEnd(this.__wbg_ptr, confirm);
    }
    /**
     * @param {number} x
     * @param {number} y
     */
    modalMove(x, y) {
        wasm.engine_modalMove(this.__wbg_ptr, x, y);
    }
    /**
     * GLB 파일을 연다. `object`(glTF 노드 번호)를 주면 그 오브젝트 하나만 연다. 파일에 든 이미지의 수를 돌려준다.
     * @param {boolean} ghost
     * @param {Uint8Array | number[]} bytes
     * @param {number | null} [object]
     * @returns {number}
     */
    modelBegin(ghost, bytes, object) {
        const val2 = +ghost;
        const val3 = +(isLikeNone(object) ? Number.MAX_SAFE_INTEGER : (object) >>> 0);
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_modelBegin(this.__wbg_ptr, val2, ptr0, len0, val3);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * 썸네일을 그리려고 연 모델을 감싸는 상자: 최소 xyz, 최대 xyz. 파일 전체이거나 (`object`가 없으면),
     * 그 안의 오브젝트 하나를 꺼내 놓았을 때의 것이다.
     * @param {number | null} [object]
     * @returns {Float32Array | undefined}
     */
    modelBounds(object) {
        const ret = wasm.engine_modelBounds(this.__wbg_ptr, isLikeNone(object) ? Number.MAX_SAFE_INTEGER : (object) >>> 0);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        }
        return v1;
    }
    /**
     * 정점을 `max_vertices`개쯤 더 올린다. 다 올렸으면 `true`. 고스트는 올린 만큼 바로 보인다.
     * @param {boolean} ghost
     * @param {number} max_vertices
     * @returns {boolean}
     */
    modelBuild(ghost, max_vertices) {
        const ret = wasm.engine_modelBuild(this.__wbg_ptr, ghost, max_vertices);
        return ret !== 0;
    }
    /**
     * 위와 같은 순서의 길이 (초).
     * @param {number} id
     * @returns {Float32Array}
     */
    modelClipDurations(id) {
        const ret = wasm.engine_modelClipDurations(this.__wbg_ptr, id);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 모델에 든 클립을 고칠 수 있는 키들로 바꾼 것. 트랙마다 [엔티티, 속성, 키의 수]에 이어
     * 키마다 `animatorTrack`과 같은 5개를 적는다.
     * @param {number} id
     * @param {number} clip
     * @returns {Float32Array}
     */
    modelClipKeys(id, clip) {
        const ret = wasm.engine_modelClipKeys(this.__wbg_ptr, id, clip);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 엔티티(없으면 가장 가까운 자손)의 모델 파일에 들어 있던 클립들의 이름.
     * @param {number} id
     * @returns {string[]}
     */
    modelClipNames(id) {
        const ret = wasm.engine_modelClipNames(this.__wbg_ptr, id);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 모델에 든 클립의 트랙들. 트랙마다 [엔티티, 속성(0: 위치, 1: 회전, 2: 스케일), 키의 수, 키의 시간…]을 이어 적는다.
     * @param {number} id
     * @param {number} clip
     * @returns {Float32Array}
     */
    modelClipTracks(id, clip) {
        const ret = wasm.engine_modelClipTracks(this.__wbg_ptr, id, clip);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * `index`번째 머티리얼을 입힌 구를 그리기 시작한다.
     * @param {number} index
     * @returns {boolean}
     */
    modelDrawMaterial(index) {
        const ret = wasm.engine_modelDrawMaterial(this.__wbg_ptr, index);
        return ret !== 0;
    }
    /**
     * 모델 전체나 glTF 노드 하나를 그리기 시작한다. 그릴 것이 없으면 `false`.
     * @param {number | null} [node]
     * @returns {boolean}
     */
    modelDraw(node) {
        const ret = wasm.engine_modelDraw(this.__wbg_ptr, isLikeNone(node) ? Number.MAX_SAFE_INTEGER : (node) >>> 0);
        return ret !== 0;
    }
    /**
     * 연 모델을 닫고 올린 것을 모두 내려놓는다.
     * @param {boolean} ghost
     */
    modelEnd(ghost) {
        wasm.engine_modelEnd(this.__wbg_ptr, ghost);
    }
    /**
     * `index`번째 이미지의 인코딩된 바이트. 머티리얼이 쓰지 않는 이미지면 `undefined`.
     * @param {boolean} ghost
     * @param {number} index
     * @returns {Uint8Array | undefined}
     */
    modelImageBytes(ghost, index) {
        const ret = wasm.engine_modelImageBytes(this.__wbg_ptr, ghost, index);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * @param {boolean} ghost
     * @param {number} index
     * @param {number} width
     * @param {number} height
     * @param {Uint8Array | number[]} rgba
     * @returns {boolean}
     */
    modelImagePixels(ghost, index, width, height, rgba) {
        const val2 = +ghost;
        const val3 = +index;
        const val4 = +width;
        const val5 = +height;
        const ptr0 = passArray8ToWasm0(rgba, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_modelImagePixels(this.__wbg_ptr, val2, val3, val4, val5, ptr0, len0);
        return ret !== 0;
    }
    /**
     * 이미지까지 다 넘겼다. 파일의 내용을 메모리에서 내려놓는다.
     * @param {boolean} ghost
     */
    modelSeal(ghost) {
        wasm.engine_modelSeal(this.__wbg_ptr, ghost);
    }
    /**
     * 목록에서 엔티티를 `before` 바로 앞으로 옮긴다. `undefined`면 맨 뒤로 보낸다. 형제 사이의 순서를 바꿀 때
     * 쓴다. 바뀌었으면 `true`.
     * @param {number} id
     * @param {number | null} [before]
     * @returns {boolean}
     */
    moveBefore(id, before) {
        const ret = wasm.engine_moveBefore(this.__wbg_ptr, id, isLikeNone(before) ? Number.MAX_SAFE_INTEGER : (before) >>> 0);
        return ret !== 0;
    }
    /**
     * @param {number} id
     * @returns {string | undefined}
     */
    name(id) {
        const ret = wasm.engine_name(this.__wbg_ptr, id);
        let v1;
        if (ret[0] !== 0) {
            v1 = getStringFromWasm0(ret[0], ret[1]);
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * 라디안 단위로 에디터 카메라를 돌린다.
     * @param {number} delta_yaw
     * @param {number} delta_pitch
     */
    orbit(delta_yaw, delta_pitch) {
        wasm.engine_orbit(this.__wbg_ptr, delta_yaw, delta_pitch);
    }
    /**
     * 머티리얼을 벗겼을 때의 색 (sRGB). 입지 않았으면 지금의 색이다.
     * @param {number} id
     * @returns {Float32Array | undefined}
     */
    ownColor(id) {
        const ret = wasm.engine_ownColor(this.__wbg_ptr, id);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        }
        return v1;
    }
    /**
     * 뷰포트 높이에 대한 비율로 에디터 카메라를 평행 이동한다.
     * @param {number} right
     * @param {number} up
     */
    pan(right, up) {
        wasm.engine_pan(this.__wbg_ptr, right, up);
    }
    /**
     * `entityIds`와 같은 순서로, 각 엔티티의 부모 번호. 부모가 없으면 0 (엔티티 번호는 1부터 시작한다).
     * @returns {Uint32Array}
     */
    parentIds() {
        const ret = wasm.engine_parentIds(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * `pick`과 같지만 `skip`에 든 엔티티는 없는 것으로 친다.
     * 같은 자리를 다시 눌러, 앞서 고른 것 뒤에 가려진 것을 고를 때 쓴다.
     * @param {number} x
     * @param {number} y
     * @param {Uint32Array | number[]} skip
     * @returns {number | undefined}
     */
    pickSkipping(x, y, skip) {
        const val2 = +x;
        const val3 = +y;
        const ptr0 = passArray32ToWasm0(skip, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_pickSkipping(this.__wbg_ptr, val2, val3, ptr0, len0);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * 화면의 한 점에 있는 엔티티. `x`, `y`는 뷰포트 왼쪽 위가 (0, 0), 오른쪽 아래가 (1, 1).
     * @param {number} x
     * @param {number} y
     * @returns {number | undefined}
     */
    pick(x, y) {
        const ret = wasm.engine_pick(this.__wbg_ptr, x, y);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * 화면의 한 점이 가리키는, 새 오브젝트를 놓을 자리. 3D에서는 바닥(y = 0), 2D에서는 정면(z = 0),
     * 방향이 고정된 시점에서는 화면과 나란하고 원점을 지나는 평면 위의 점이다.
     * 그 면을 향하지 않거나 너무 멀면 없다.
     * @param {number} x
     * @param {number} y
     * @returns {Float32Array | undefined}
     */
    placePoint(x, y) {
        const ret = wasm.engine_placePoint(this.__wbg_ptr, x, y);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        }
        return v1;
    }
    /**
     * 머티리얼을 입힌 구를 그리기 시작한다. 색은 sRGB. 앞서 시작한 것을 아직 받지 않았으면 `false`.
     * `yaw`, `pitch`는 구를 돌린 각(도).
     * @param {number} material
     * @param {number} r
     * @param {number} g
     * @param {number} b
     * @param {number} metallic
     * @param {number} roughness
     * @param {number} yaw
     * @param {number} pitch
     * @returns {boolean}
     */
    previewBegin(material, r, g, b, metallic, roughness, yaw, pitch) {
        const ret = wasm.engine_previewBegin(this.__wbg_ptr, material, r, g, b, metallic, roughness, yaw, pitch);
        return ret !== 0;
    }
    /**
     * 미리보기 그림의 한 변 (픽셀).
     * @returns {number}
     */
    get previewSize() {
        const ret = wasm.engine_previewSize(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * 다 그려진 미리보기의 픽셀(8비트 RGBA). 아직이면 `undefined`.
     * @returns {Uint8Array | undefined}
     */
    previewTake() {
        const ret = wasm.engine_previewTake(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * 인스펙터에 보여 줄 값 37개: 위치 xyz, 회전 xyz(도), 크기 xyz (셋 다 부모 기준), 메시의 색 rgb(sRGB 0~1),
     * 빛의 종류(0: 없음, 나머지는 `setLight`와 같다), 빛의 색 rgb, 빛의 세기, `setLight`의 `shape` 10개,
     * 카메라의 세로 시야각(도)과 가까운·먼 평면의 거리(카메라가 없으면 0),
     * 금속성, 거칠기, 카메라의 직교 여부와 크기, 방향광 그림자의 부드러움과 보정 배율, 카메라의 화면 비율.
     * @param {number} id
     * @returns {Float32Array | undefined}
     */
    properties(id) {
        const ret = wasm.engine_properties(this.__wbg_ptr, id);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        }
        return v1;
    }
    /**
     * 엔티티와 그 자손들을 씬에서 지운다. `restore`로 되살릴 수 있도록 엔진이 보관해 둔다.
     * @param {number} id
     * @returns {boolean}
     */
    remove(id) {
        const ret = wasm.engine_remove(this.__wbg_ptr, id);
        return ret !== 0;
    }
    /**
     * 렌더러의 상태 5개: 씬을 그리는 드로우 콜 수, 그리는 오브젝트 수, 메시 수, 머티리얼 수, 텍스처 수.
     * 마지막으로 그린 프레임 기준이다.
     * @returns {Uint32Array}
     */
    renderStats() {
        const ret = wasm.engine_renderStats(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 바뀐 것이 있을 때만 그린다. 다음 프레임에 다시 불러야 하면 `true`를 돌려준다
     * (예: 화면 표면을 다시 구성하느라 이번 프레임을 건너뛴 경우).
     * @returns {boolean}
     */
    render() {
        const ret = wasm.engine_render(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * 바뀐 것이 없어도 다음 `render`에서 다시 그리게 한다 (성능을 잴 때).
     */
    requestRender() {
        wasm.engine_requestRender(this.__wbg_ptr);
    }
    /**
     * `view`번 뷰포트의 크기를 물리 픽셀 단위로 바꾼다.
     * @param {number} view
     * @param {number} width
     * @param {number} height
     */
    resize(view, width, height) {
        wasm.engine_resize(this.__wbg_ptr, view, width, height);
    }
    /**
     * `remove`로 지운 엔티티(와 그 자손들)를 같은 번호, 같은 자리로 되살린다.
     * @param {number} id
     * @returns {boolean}
     */
    restore(id) {
        const ret = wasm.engine_restore(this.__wbg_ptr, id);
        return ret !== 0;
    }
    /**
     * 하나만 고른다. `undefined`를 주면 선택을 푼다.
     * @param {number | null} [id]
     */
    select(id) {
        wasm.engine_select(this.__wbg_ptr, isLikeNone(id) ? Number.MAX_SAFE_INTEGER : (id) >>> 0);
    }
    /**
     * @returns {number | undefined}
     */
    get selected() {
        const ret = wasm.engine_selected(this.__wbg_ptr);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * 고른 엔티티들의 번호 (고른 순서대로, 마지막이 대표).
     * @returns {Uint32Array}
     */
    selection() {
        const ret = wasm.engine_selection(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 에디터 카메라의 세로 시야각(도)과 가까운 평면까지의 거리.
     * @param {number} fov_y_degrees
     * @param {number} near
     */
    setCameraLens(fov_y_degrees, near) {
        wasm.engine_setCameraLens(this.__wbg_ptr, fov_y_degrees, near);
    }
    /**
     * 카메라 엔티티의 시점을 화면의 한 구역에 미리 보여 준다. `undefined`를 주면 없앤다.
     * 자리는 화면 전체를 1로 본 왼쪽, 위, 너비, 높이다.
     * @param {number | null | undefined} id
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     */
    setCameraPreview(id, x, y, width, height) {
        wasm.engine_setCameraPreview(this.__wbg_ptr, isLikeNone(id) ? Number.MAX_SAFE_INTEGER : (id) >>> 0, x, y, width, height);
    }
    /**
     * 카메라 컴포넌트를 넣거나 바꾼다: 세로 시야각(도), 가까운 평면과 먼 평면까지의 거리, 직교 여부와 직교일 때의 크기, 가로/세로 화면 비율(0이면 창에 맞춘다). 시야각에 `undefined`를 주면 뗀다.
     * @param {number} id
     * @param {number | null | undefined} degrees
     * @param {number} near
     * @param {number} far
     * @param {boolean} orthographic
     * @param {number} size
     * @param {number} aspect
     */
    setCamera(id, degrees, near, far, orthographic, size, aspect) {
        wasm.engine_setCamera(this.__wbg_ptr, id, isLikeNone(degrees) ? Number.MAX_SAFE_INTEGER : Math.fround(degrees), near, far, orthographic, size, aspect);
    }
    /**
     * 메시의 sRGB 색 (0~1).
     * @param {number} id
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    setColor(id, r, g, b) {
        wasm.engine_setColor(this.__wbg_ptr, id, r, g, b);
    }
    /**
     * 씬의 환경을 정한다. `values`는 18개: 배경색 rgb, 환경광 색 rgb, 환경광 세기, 노출,
     * 톤 매핑(0: 없음, 1: ACES), 안개 색 rgb, 안개 짙기, 환경 맵 밝기, 환경 맵 회전(도),
     * 환경 맵을 배경으로 그릴지(0/1), 안개의 기준 높이(m), 안개가 위로 옅어지는 정도,
     * 방향광 그림자의 해상도(0: 낮음, 1: 보통, 2: 높음).
     * 색은 화면에서 고른 값(sRGB, 0~1) 그대로 준다.
     * @param {Float32Array | number[]} values
     */
    setEnvironment(values) {
        const ptr0 = passArrayF32ToWasm0(values, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.engine_setEnvironment(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * 이동·회전의 축을 오브젝트 자신의 축에 맞출지(`true`), 월드의 축에 맞출지(`false`).
     * 스케일은 늘 오브젝트의 축을 따른다.
     * @param {boolean} local
     */
    setGizmoLocal(local) {
        wasm.engine_setGizmoLocal(this.__wbg_ptr, local);
    }
    /**
     * @param {GizmoKind} kind
     */
    setGizmo(kind) {
        wasm.engine_setGizmo(this.__wbg_ptr, kind);
    }
    /**
     * 뷰포트의 도우미 표시를 켜고 끈다: 바닥 격자, 빛·카메라의 표식, 선택 외곽선. 숨긴 표식은 클릭으로 집히지도 않는다.
     * @param {boolean} grid
     * @param {boolean} markers
     * @param {boolean} outline
     */
    setHelpers(grid, markers, outline) {
        wasm.engine_setHelpers(this.__wbg_ptr, grid, markers, outline);
    }
    /**
     * 빛 컴포넌트를 넣거나 바꾼다. `kind`는 0: 뗀다, 1: 방향광, 2: 점광원, 3: 스포트, 4: 에어리어, 5: 반구.
     * 색은 sRGB (0~1). `shape`는 12개: 닿는 거리(0이면 끝없이), 원뿔의 각도(도), 가장자리의 흐림(0~1),
     * 판의 너비와 높이, 땅의 색 rgb, 그림자를 드리우면 1, 그림자를 그리는 거리, 그림자의 부드러움(0~1), 보정 배율(0~4). 종류마다 일부만 쓰고 나머지는 보관만 한다.
     * @param {number} id
     * @param {number} kind
     * @param {number} r
     * @param {number} g
     * @param {number} b
     * @param {number} intensity
     * @param {Float32Array | number[]} shape
     */
    setLight(id, kind, r, g, b, intensity, shape) {
        const val2 = +id;
        const val3 = +kind;
        const val4 = +r;
        const val5 = +g;
        const val6 = +b;
        const val7 = +intensity;
        const ptr0 = passArrayF32ToWasm0(shape, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.engine_setLight(this.__wbg_ptr, val2, val3, val4, val5, val6, val7, ptr0, len0);
    }
    /**
     * 엔티티와 그 자손들을 잠그거나 푼다. 잠근 것은 뷰포트에서 집히지 않고 기즈모·키보드 조작으로 움직이지 않는다.
     * @param {number} id
     * @param {boolean} locked
     */
    setLocked(id, locked) {
        wasm.engine_setLocked(this.__wbg_ptr, id, locked);
    }
    /**
     * 엔티티에 머티리얼을 입힌다. `undefined`면 벗겨서 본래의 겉모습(색 포함)으로 되돌린다.
     * @param {number} id
     * @param {number | null} [material]
     */
    setMaterial(id, material) {
        wasm.engine_setMaterial(this.__wbg_ptr, id, isLikeNone(material) ? Number.MAX_SAFE_INTEGER : (material) >>> 0);
    }
    /**
     * 축을 고정한다: 0 = X, 1 = Y, 2 = Z. `undefined`면 고정을 푼다.
     * @param {number | null} [axis]
     */
    setModalAxis(axis) {
        wasm.engine_setModalAxis(this.__wbg_ptr, isLikeNone(axis) ? Number.MAX_SAFE_INTEGER : (axis) >>> 0);
    }
    /**
     * @param {number} id
     * @param {string} name
     */
    setName(id, name) {
        const val2 = +id;
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.engine_setName(this.__wbg_ptr, val2, ptr0, len0);
    }
    /**
     * 켜면 이동 조작이 오리진만 옮긴다: 메시와 자식들은 제자리에 있다. 회전과 스케일은 하지 않는다.
     * @param {boolean} on
     */
    setOriginOnly(on) {
        wasm.engine_setOriginOnly(this.__wbg_ptr, on);
    }
    /**
     * 선택 외곽선의 색 (sRGB, 0~1).
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    setOutlineColor(r, g, b) {
        wasm.engine_setOutlineColor(this.__wbg_ptr, r, g, b);
    }
    /**
     * 엔티티의 부모를 바꾼다. `undefined`면 최상위로 꺼낸다. 화면에서의 위치·회전·크기는 유지되고
     * 부모 기준 값(`properties`가 돌려주는 값)이 바뀐다. 자기 자신이나 자기 자손은 부모로 삼을 수 없다.
     * 바뀌었으면 `true`.
     * @param {number} id
     * @param {number | null} [parent]
     * @returns {boolean}
     */
    setParent(id, parent) {
        const ret = wasm.engine_setParent(this.__wbg_ptr, id, isLikeNone(parent) ? Number.MAX_SAFE_INTEGER : (parent) >>> 0);
        return ret !== 0;
    }
    /**
     * 오리진에서 내용물(자기 메시와 자식들)까지의 거리 (로컬 공간).
     * @param {number} id
     * @param {number} x
     * @param {number} y
     * @param {number} z
     */
    setPivot(id, x, y, z) {
        wasm.engine_setPivot(this.__wbg_ptr, id, x, y, z);
    }
    /**
     * @param {number} id
     * @param {number} x
     * @param {number} y
     * @param {number} z
     */
    setPosition(id, x, y, z) {
        wasm.engine_setPosition(this.__wbg_ptr, id, x, y, z);
    }
    /**
     * 화면에 입힐 후처리. 값 12개를 `PostSettings`의 순서로 받고, 비어 있으면 끈다.
     * 이 기기에서 할 수 없으면 `false`를 돌려주고 후처리 없이 그린다.
     * @param {Float32Array | number[]} values
     * @returns {boolean}
     */
    setPost(values) {
        const ptr0 = passArrayF32ToWasm0(values, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_setPost(this.__wbg_ptr, ptr0, len0);
        return ret !== 0;
    }
    /**
     * 각 축 둘레의 회전 각도 (도).
     * @param {number} id
     * @param {number} x
     * @param {number} y
     * @param {number} z
     */
    setRotation(id, x, y, z) {
        wasm.engine_setRotation(this.__wbg_ptr, id, x, y, z);
    }
    /**
     * @param {number} id
     * @param {number} x
     * @param {number} y
     * @param {number} z
     */
    setScale(id, x, y, z) {
        wasm.engine_setScale(this.__wbg_ptr, id, x, y, z);
    }
    /**
     * 여러 개를 고른다. 마지막 것이 기즈모가 붙는 대표가 된다. 씬에 없는 번호는 무시한다.
     * @param {Uint32Array | number[]} ids
     */
    setSelection(ids) {
        const ptr0 = passArray32ToWasm0(ids, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.engine_setSelection(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * 씬을 그리는 방식. 0: 렌더, 1: 머티리얼 프리뷰, 2: 솔리드, 3: 와이어프레임.
     * @param {number} mode
     */
    setShading(mode) {
        wasm.engine_setShading(this.__wbg_ptr, mode);
    }
    /**
     * 도형을 다시 나눈다. 값의 순서는 `shapeDetail`과 같고, 쓰지 않는 값은 무시한다. 범위를 벗어난 값은 끝값으로 맞춘다.
     * @param {number} id
     * @param {number} first
     * @param {number} second
     */
    setShapeDetail(id, first, second) {
        wasm.engine_setShapeDetail(this.__wbg_ptr, id, first, second);
    }
    /**
     * 메시 컴포넌트를 이 도형으로 바꾸거나(없으면 붙인다), `undefined`를 주어 뗀다.
     * 색과 머티리얼은 그대로이고 나누는 값은 처음 값이 된다. 도형이 아닌 종류면 바뀌지 않는다.
     * @param {number} id
     * @param {EntityType | null} [shape]
     */
    setShape(id, shape) {
        wasm.engine_setShape(this.__wbg_ptr, id, isLikeNone(shape) ? 20 : shape);
    }
    /**
     * Radiance HDR(.hdr) 파일을 환경 맵으로 쓴다: 하늘 배경과 환경광의 출처가 된다.
     * 돌려주는 값은 올린 크기 [너비, 높이]다 (큰 파일은 줄여서 올린다).
     * @param {Uint8Array | number[]} bytes
     * @returns {Uint32Array}
     */
    setSky(bytes) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_setSky(this.__wbg_ptr, ptr0, len0);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v2 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v2;
    }
    /**
     * 스냅을 켜거나 끈다. 조작 도중에 바꿔도 다음 움직임부터 바로 적용된다.
     * @param {boolean} enabled
     */
    setSnapEnabled(enabled) {
        wasm.engine_setSnapEnabled(this.__wbg_ptr, enabled);
    }
    /**
     * 조작할 때 맞출 간격: 이동(월드 단위), 회전(도), 스케일 배율. 0이면 그 항목은 맞추지 않는다.
     * @param {number} translate
     * @param {number} rotate_degrees
     * @param {number} scale
     */
    setSnap(translate, rotate_degrees, scale) {
        wasm.engine_setSnap(this.__wbg_ptr, translate, rotate_degrees, scale);
    }
    /**
     * 표면의 금속성과 거칠기 (0~1). 머티리얼의 값에 곱해진다.
     * @param {number} id
     * @param {number} metallic
     * @param {number} roughness
     */
    setSurface(id, metallic, roughness) {
        wasm.engine_setSurface(this.__wbg_ptr, id, metallic, roughness);
    }
    /**
     * 2D 보기를 켜거나 끈다. 켜면 원근 없이 정면(XY 평면)을 보고 방향이 고정되며, 격자도 XY 평면에 선다.
     * 끄면 켜기 전에 보던 방향으로 돌아간다. 시점은 부드럽게 넘어간다.
     * @param {boolean} enabled
     */
    setView2d(enabled) {
        wasm.engine_setView2d(this.__wbg_ptr, enabled);
    }
    /**
     * 에디터 카메라가 보는 방향을 바로 정한다 (라디안). `yaw` 0은 +Z 쪽에서, π/2는 +X 쪽에서 본다.
     * `pitch`가 양수면 위에서 내려다본다.
     * @param {number} yaw
     * @param {number} pitch
     */
    setViewAngles(yaw, pitch) {
        wasm.engine_setViewAngles(this.__wbg_ptr, yaw, pitch);
    }
    /**
     * `view`번 뷰포트를 원근 없이 정해진 쪽에서만 보게 한다 (라디안. `setViewAngles`와 같은 각도).
     * 방향이 고정되어 옮기고 확대하는 것만 된다. `yaw`가 `undefined`면 고정하기 전의 원근 시점으로 돌아간다.
     * @param {number} view
     * @param {number | null | undefined} yaw
     * @param {number} pitch
     */
    setViewAxis(view, yaw, pitch) {
        wasm.engine_setViewAxis(this.__wbg_ptr, view, isLikeNone(yaw) ? Number.MAX_SAFE_INTEGER : Math.fround(yaw), pitch);
    }
    /**
     * 카메라 엔티티의 시점으로 본다. `undefined`를 주면 에디터 카메라로 돌아간다.
     * 카메라가 아닌 엔티티를 주면 바뀌지 않는다. 바뀐 뒤의 값을 돌려준다.
     * `animate`가 참이면 지금 시점에서 새 시점으로 부드럽게 넘어간다 (`advanceView`로 진행시킨다).
     * @param {number | null | undefined} id
     * @param {boolean} animate
     * @returns {number | undefined}
     */
    setViewCamera(id, animate) {
        const ret = wasm.engine_setViewCamera(this.__wbg_ptr, isLikeNone(id) ? Number.MAX_SAFE_INTEGER : (id) >>> 0, animate);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * 카메라 시점으로 볼 때, 그 카메라에 보이는 것을 화면 가운데의 이만큼(0.1~1)에 담고 둘레에는 그 바깥을 더 보여 준다.
     * @param {number} size
     */
    setViewFrame(size) {
        wasm.engine_setViewFrame(this.__wbg_ptr, size);
    }
    /**
     * 엔티티와 그 자손들을 보이거나 숨긴다. 숨긴 것은 그리지 않고 집히지 않으며, 빛이라면 비추지 않는다.
     * @param {number} id
     * @param {boolean} visible
     */
    setVisible(id, visible) {
        wasm.engine_setVisible(this.__wbg_ptr, id, visible);
    }
    /**
     * 엔티티들을 월드 기준의 자리로 옮긴다. `poses`는 하나에 7개(위치 xyz, 회전 xyzw)씩이다.
     * 부모와 자식을 함께 옮길 때는 부모를 먼저 적는다.
     * @param {Uint32Array | number[]} ids
     * @param {Float32Array | number[]} poses
     */
    setWorldPoses(ids, poses) {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArray32ToWasm0(ids, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF32ToWasm0(poses, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 4, 4); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 4, 4); }
            throw e;
        }
        wasm.engine_setWorldPoses(this.__wbg_ptr, ptr0, len0, ptr1, len1);
    }
    /**
     * 도형을 얼마나 잘게 나눴는지. 정할 수 있는 값마다 (지금 값, 처음 값, 최소, 최대) 4개씩이고,
     * 순서는 구·캡슐: 둘레, 위아래 / 원기둥·원뿔·원판: 둘레 / 도넛: 둘레, 관 / 계단: 칸 수. 정할 것이 없으면 비어 있다.
     * @param {number} id
     * @returns {Uint32Array}
     */
    shapeDetail(id) {
        const ret = wasm.engine_shapeDetail(this.__wbg_ptr, id);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 조작을 받고 있지 않은 뷰포트를 그릴지 정한다.
     * @param {number} view
     * @param {boolean} shown
     */
    showView(view, shown) {
        wasm.engine_showView(this.__wbg_ptr, view, shown);
    }
    /**
     * 엔티티를 원점에 만들고 번호를 돌려준다. `Model`은 만들 수 없고 0을 돌려준다 (`importBegin`을 쓴다).
     * @param {EntityType} entity_type
     * @returns {number}
     */
    spawn(entity_type) {
        const ret = wasm.engine_spawn(this.__wbg_ptr, entity_type);
        return ret >>> 0;
    }
    /**
     * 시점으로 보고 있는 카메라가 보는 방향은 그대로 두고, 선택한 것이 화면에 차는 곳으로 부드럽게 간다.
     * `beginSteer`를 부른 뒤에 쓴다. 그 카메라 자신을 골랐거나 고른 것이 없으면 거짓.
     * @returns {boolean}
     */
    steerToSelected() {
        const ret = wasm.engine_steerToSelected(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * `surfacePositions`의 정점으로 이룬 삼각형들.
     * @param {number} id
     * @returns {Uint32Array}
     */
    surfaceIndices(id) {
        const ret = wasm.engine_surfaceIndices(this.__wbg_ptr, id);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 엔티티가 그리는 모양의 정점 자리 (로컬 공간, xyz씩). 자신의 메시가 없으면 자손들의 것을 모은다.
     * @param {number} id
     * @returns {Float32Array}
     */
    surfacePositions(id) {
        const ret = wasm.engine_surfacePositions(this.__wbg_ptr, id);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 디코딩한 픽셀(행 순서의 8비트 RGBA)로 텍스처를 만들고 번호를 돌려준다. `srgb`는 색을 담은 이미지인지.
     * @param {number} width
     * @param {number} height
     * @param {Uint8Array | number[]} rgba
     * @param {boolean} srgb
     * @returns {number | undefined}
     */
    textureCreate(width, height, rgba, srgb) {
        const val2 = +width;
        const val3 = +height;
        const val4 = +srgb;
        const ptr0 = passArray8ToWasm0(rgba, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.engine_textureCreate(this.__wbg_ptr, val2, val3, ptr0, len0, val4);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * @param {number} id
     */
    textureRelease(id) {
        wasm.engine_textureRelease(this.__wbg_ptr, id);
    }
    /**
     * 조작을 받을 뷰포트를 바꾼다. 이후의 좌표와 시점 조작은 모두 이 뷰포트의 것이다.
     * `keep`은 손을 뗀 뷰포트를 계속 그릴지.
     * @param {number} view
     * @param {boolean} keep
     */
    useView(view, keep) {
        wasm.engine_useView(this.__wbg_ptr, view, keep);
    }
    /**
     * 월드의 X, Y, Z축이 화면에서 어느 쪽을 향하는지를 `out`에 9개 값으로 적는다 (축마다 3개).
     * 각 값은 (오른쪽, 위, 화면에서 보는 사람 쪽) 성분이다. 뷰포트 구석의 방향 표시에 쓴다.
     * @param {Float32Array} out
     */
    viewAxes(out) {
        var ptr0 = passArrayF32ToWasm0(out, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.engine_viewAxes(this.__wbg_ptr, ptr0, len0, out);
    }
    /**
     * 지금 시점으로 쓰고 있는 카메라 엔티티. 에디터 카메라로 보고 있으면 `undefined`.
     * @returns {number | undefined}
     */
    get viewCamera() {
        const ret = wasm.engine_viewCamera(this.__wbg_ptr);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * 지금 화면을 그리는 카메라의 뷰 투영 행렬 (열 우선 16개).
     * @param {Float32Array} out
     */
    viewProjection(out) {
        var ptr0 = passArrayF32ToWasm0(out, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.engine_viewProjection(this.__wbg_ptr, ptr0, len0, out);
    }
    /**
     * 조작을 받고 있는 뷰포트의 번호.
     * @returns {number}
     */
    get view() {
        const ret = wasm.engine_view(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * 월드 기준의 위치 xyz, 회전(사원수 xyzw), 크기 xyz.
     * @param {number} id
     * @returns {Float32Array | undefined}
     */
    worldPose(id) {
        const ret = wasm.engine_worldPose(this.__wbg_ptr, id);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        }
        return v1;
    }
    /**
     * 1보다 작으면 다가가고 크면 멀어진다.
     * @param {number} factor
     */
    zoom(factor) {
        wasm.engine_zoom(this.__wbg_ptr, factor);
    }
}
if (Symbol.dispose) Engine.prototype[Symbol.dispose] = Engine.prototype.free;

/**
 * 만들 수 있는 엔티티의 종류.
 * @enum {0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19}
 */
export const EntityType = Object.freeze({
    Cube: 0, "0": "Cube",
    Sphere: 1, "1": "Sphere",
    Plane: 2, "2": "Plane",
    DirectionalLight: 3, "3": "DirectionalLight",
    PointLight: 4, "4": "PointLight",
    Camera: 5, "5": "Camera",
    /**
     * 파일에서 가져온 메시. `spawn`으로는 만들 수 없다.
     */
    Model: 6, "6": "Model",
    /**
     * 아무것도 그리지 않는, 다른 엔티티들을 묶는 부모.
     */
    Empty: 7, "7": "Empty",
    Cylinder: 8, "8": "Cylinder",
    Capsule: 9, "9": "Capsule",
    Cone: 10, "10": "Cone",
    Torus: 11, "11": "Torus",
    /**
     * 밑면이 정사각형인 사각뿔.
     */
    Pyramid: 12, "12": "Pyramid",
    /**
     * 경사로.
     */
    Wedge: 13, "13": "Wedge",
    Stairs: 14, "14": "Stairs",
    /**
     * 바닥에 눕힌 원판.
     */
    Disc: 15, "15": "Disc",
    /**
     * 세워서 +Z를 보는 정사각형.
     */
    Quad: 16, "16": "Quad",
    SpotLight: 17, "17": "SpotLight",
    AreaLight: 18, "18": "AreaLight",
    HemisphereLight: 19, "19": "HemisphereLight",
});

/**
 * 트랜스폼 기즈모의 종류.
 * @enum {0 | 1 | 2 | 3}
 */
export const GizmoKind = Object.freeze({
    /**
     * 기즈모를 보이지 않는다 (선택만 하는 상태).
     */
    None: 0, "0": "None",
    Translate: 1, "1": "Translate",
    Rotate: 2, "2": "Rotate",
    Scale: 3, "3": "Scale",
});
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg_Error_208446807d0d1e30: function(arg0, arg1) {
            const ret = Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_Window_2eea0e8c11667edf: function(arg0) {
            const ret = arg0.Window;
            return ret;
        },
        __wbg_WorkerGlobalScope_3c7dac1200510f9e: function(arg0) {
            const ret = arg0.WorkerGlobalScope;
            return ret;
        },
        __wbg___wbindgen_copy_to_typed_array_680b191e71920dc1: function(arg0, arg1, arg2) {
            new Uint8Array(arg2.buffer, arg2.byteOffset, arg2.byteLength).set(getArrayU8FromWasm0(arg0, arg1));
        },
        __wbg___wbindgen_debug_string_f249a2a76caa9a55: function(arg0, arg1) {
            const ret = debugString(arg1);
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_is_function_741ff2bb612836f5: function(arg0) {
            const ret = typeof(arg0) === 'function';
            return ret;
        },
        __wbg___wbindgen_is_null_c22311b1cc228e3a: function(arg0) {
            const ret = arg0 === null;
            return ret;
        },
        __wbg___wbindgen_is_string_fc456fee5d3317de: function(arg0) {
            const ret = typeof(arg0) === 'string';
            return ret;
        },
        __wbg___wbindgen_is_undefined_be5b34249ff1fc15: function(arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_string_get_7ce8eee7fd327545: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg__wbg_cb_unref_09736879a3f67559: function(arg0) {
            arg0._wbg_cb_unref();
        },
        __wbg_beginRenderPass_42a259ff4e5eca67: function() { return handleError(function (arg0, arg1) {
            const ret = arg0.beginRenderPass(arg1);
            return ret;
        }, arguments); },
        __wbg_call_a410eb4b59ed5965: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.call(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_configure_508f3035b606bb74: function() { return handleError(function (arg0, arg1) {
            arg0.configure(arg1);
        }, arguments); },
        __wbg_copyTextureToBuffer_88bcf140711c754a: function() { return handleError(function (arg0, arg1, arg2, arg3) {
            arg0.copyTextureToBuffer(arg1, arg2, arg3);
        }, arguments); },
        __wbg_createBindGroupLayout_db62c0c8d59c1362: function() { return handleError(function (arg0, arg1) {
            const ret = arg0.createBindGroupLayout(arg1);
            return ret;
        }, arguments); },
        __wbg_createBindGroup_e6598a031aa86476: function(arg0, arg1) {
            const ret = arg0.createBindGroup(arg1);
            return ret;
        },
        __wbg_createBuffer_abdff9466d60b4ee: function() { return handleError(function (arg0, arg1) {
            const ret = arg0.createBuffer(arg1);
            return ret;
        }, arguments); },
        __wbg_createCommandEncoder_2bf53c21b5947b1d: function(arg0, arg1) {
            const ret = arg0.createCommandEncoder(arg1);
            return ret;
        },
        __wbg_createPipelineLayout_cfa06d2b432b7035: function(arg0, arg1) {
            const ret = arg0.createPipelineLayout(arg1);
            return ret;
        },
        __wbg_createRenderPipeline_578e922ae509d0c4: function() { return handleError(function (arg0, arg1) {
            const ret = arg0.createRenderPipeline(arg1);
            return ret;
        }, arguments); },
        __wbg_createSampler_c47d9e091432ab0a: function(arg0, arg1) {
            const ret = arg0.createSampler(arg1);
            return ret;
        },
        __wbg_createShaderModule_e97d2748d02dfa91: function(arg0, arg1) {
            const ret = arg0.createShaderModule(arg1);
            return ret;
        },
        __wbg_createTexture_5f030a0cccdc8591: function() { return handleError(function (arg0, arg1) {
            const ret = arg0.createTexture(arg1);
            return ret;
        }, arguments); },
        __wbg_createView_09e0e676463cecea: function() { return handleError(function (arg0, arg1) {
            const ret = arg0.createView(arg1);
            return ret;
        }, arguments); },
        __wbg_debug_29e5044b8c3730bb: function(arg0) {
            console.debug(arg0);
        },
        __wbg_description_08111d97288c92de: function(arg0, arg1) {
            const ret = arg1.description;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_document_3b5c3071b43e97ee: function(arg0) {
            const ret = arg0.document;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_done_57e08d0be6e30c02: function(arg0) {
            const ret = arg0.done;
            return ret;
        },
        __wbg_drawIndexed_98ceae7826d3cf38: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.drawIndexed(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4, arg5 >>> 0);
        },
        __wbg_draw_1fec30819b27edeb: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.draw(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4 >>> 0);
        },
        __wbg_end_c253c98163862dc7: function(arg0) {
            arg0.end();
        },
        __wbg_engine_new: function(arg0) {
            const ret = Engine.__wrap(arg0);
            return ret;
        },
        __wbg_error_757e9472f8410341: function(arg0, arg1) {
            let deferred0_0;
            let deferred0_1;
            try {
                deferred0_0 = arg0;
                deferred0_1 = arg1;
                console.error(getStringFromWasm0(arg0, arg1));
            } finally {
                wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
            }
        },
        __wbg_error_d1fc0193610e0e39: function(arg0) {
            console.error(arg0);
        },
        __wbg_features_21b67b9db055df6a: function(arg0) {
            const ret = arg0.features;
            return ret;
        },
        __wbg_finish_19a97d34cce03dd8: function(arg0, arg1) {
            const ret = arg0.finish(arg1);
            return ret;
        },
        __wbg_finish_8642c0ffd4348612: function(arg0) {
            const ret = arg0.finish();
            return ret;
        },
        __wbg_getContext_1938edb9a972f63d: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.getContext(getStringFromWasm0(arg1, arg2));
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        }, arguments); },
        __wbg_getContext_d93f904b714852ae: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.getContext(getStringFromWasm0(arg1, arg2));
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        }, arguments); },
        __wbg_getCurrentTexture_9f208d94dd233dd0: function() { return handleError(function (arg0) {
            const ret = arg0.getCurrentTexture();
            return ret;
        }, arguments); },
        __wbg_getMappedRange_7793601815075041: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.getMappedRange(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_getPreferredCanvasFormat_1de1aae5b9a5e3df: function(arg0) {
            const ret = arg0.getPreferredCanvasFormat();
            return (__wbindgen_enum_GpuTextureFormat.indexOf(ret) + 1 || 102) - 1;
        },
        __wbg_get_0c55869fe53c7d14: function(arg0, arg1) {
            const ret = arg0[arg1 >>> 0];
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_gpu_d3192d6ec3a8dfb0: function(arg0) {
            const ret = arg0.gpu;
            return ret;
        },
        __wbg_info_332523bd6a02ea1c: function(arg0) {
            const ret = arg0.info;
            return ret;
        },
        __wbg_info_ef9e889444913d2f: function(arg0) {
            console.info(arg0);
        },
        __wbg_instanceof_Window_5cf453f5639aa1a2: function(arg0) {
            let result;
            try {
                result = arg0 instanceof Window;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_isFallbackAdapter_6bc5bf5dbbfbb11d: function(arg0) {
            const ret = arg0.isFallbackAdapter;
            return ret;
        },
        __wbg_label_41404e58f675de82: function(arg0, arg1) {
            const ret = arg1.label;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_length_186163212ffe79c3: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_limits_217740ad49b007bc: function(arg0) {
            const ret = arg0.limits;
            return ret;
        },
        __wbg_limits_2a594a4714068364: function(arg0) {
            const ret = arg0.limits;
            return ret;
        },
        __wbg_log_ff86bbb34c295e21: function(arg0) {
            console.log(arg0);
        },
        __wbg_mapAsync_ce2b6eca2cec92cb: function(arg0, arg1, arg2, arg3) {
            const ret = arg0.mapAsync(arg1 >>> 0, arg2, arg3);
            return ret;
        },
        __wbg_maxBindGroupsPlusVertexBuffers_10dc68261d86255f: function(arg0) {
            const ret = arg0.maxBindGroupsPlusVertexBuffers;
            return ret;
        },
        __wbg_maxBindGroups_5891004bb0ead0d3: function(arg0) {
            const ret = arg0.maxBindGroups;
            return ret;
        },
        __wbg_maxBindingsPerBindGroup_c923a00c206afc1d: function(arg0) {
            const ret = arg0.maxBindingsPerBindGroup;
            return ret;
        },
        __wbg_maxBufferSize_4dc582b84f35b452: function(arg0) {
            const ret = arg0.maxBufferSize;
            return ret;
        },
        __wbg_maxColorAttachmentBytesPerSample_36c5e897e052d205: function(arg0) {
            const ret = arg0.maxColorAttachmentBytesPerSample;
            return ret;
        },
        __wbg_maxColorAttachments_ff23b26e06544226: function(arg0) {
            const ret = arg0.maxColorAttachments;
            return ret;
        },
        __wbg_maxComputeInvocationsPerWorkgroup_18eefb5aa0d4729c: function(arg0) {
            const ret = arg0.maxComputeInvocationsPerWorkgroup;
            return ret;
        },
        __wbg_maxComputeWorkgroupSizeX_1d2702ced49c81ee: function(arg0) {
            const ret = arg0.maxComputeWorkgroupSizeX;
            return ret;
        },
        __wbg_maxComputeWorkgroupSizeY_e69c4a7a3dcf643b: function(arg0) {
            const ret = arg0.maxComputeWorkgroupSizeY;
            return ret;
        },
        __wbg_maxComputeWorkgroupSizeZ_c64537dd6d429659: function(arg0) {
            const ret = arg0.maxComputeWorkgroupSizeZ;
            return ret;
        },
        __wbg_maxComputeWorkgroupStorageSize_a64e2260457552c3: function(arg0) {
            const ret = arg0.maxComputeWorkgroupStorageSize;
            return ret;
        },
        __wbg_maxComputeWorkgroupsPerDimension_cd44fb38897441be: function(arg0) {
            const ret = arg0.maxComputeWorkgroupsPerDimension;
            return ret;
        },
        __wbg_maxDynamicStorageBuffersPerPipelineLayout_0f7a4ebc038d1bd5: function(arg0) {
            const ret = arg0.maxDynamicStorageBuffersPerPipelineLayout;
            return ret;
        },
        __wbg_maxDynamicUniformBuffersPerPipelineLayout_e206396c89eae2bc: function(arg0) {
            const ret = arg0.maxDynamicUniformBuffersPerPipelineLayout;
            return ret;
        },
        __wbg_maxInterStageShaderVariables_acb3b503d423a119: function(arg0) {
            const ret = arg0.maxInterStageShaderVariables;
            return ret;
        },
        __wbg_maxSampledTexturesPerShaderStage_9cad5010c7e6b12c: function(arg0) {
            const ret = arg0.maxSampledTexturesPerShaderStage;
            return ret;
        },
        __wbg_maxSamplersPerShaderStage_d374babc6b0bec10: function(arg0) {
            const ret = arg0.maxSamplersPerShaderStage;
            return ret;
        },
        __wbg_maxStorageBufferBindingSize_de9dac1adf65a8d9: function(arg0) {
            const ret = arg0.maxStorageBufferBindingSize;
            return ret;
        },
        __wbg_maxStorageBuffersInFragmentStage_d6eb21492a980305: function(arg0) {
            const ret = arg0.maxStorageBuffersInFragmentStage;
            return ret;
        },
        __wbg_maxStorageBuffersInVertexStage_64158125beb817cb: function(arg0) {
            const ret = arg0.maxStorageBuffersInVertexStage;
            return ret;
        },
        __wbg_maxStorageBuffersPerShaderStage_d6666b36d8a58c4c: function(arg0) {
            const ret = arg0.maxStorageBuffersPerShaderStage;
            return ret;
        },
        __wbg_maxStorageTexturesInFragmentStage_41166a530778c580: function(arg0) {
            const ret = arg0.maxStorageTexturesInFragmentStage;
            return ret;
        },
        __wbg_maxStorageTexturesInVertexStage_c4756948aa1dbdd0: function(arg0) {
            const ret = arg0.maxStorageTexturesInVertexStage;
            return ret;
        },
        __wbg_maxStorageTexturesPerShaderStage_e680d021dd03ac70: function(arg0) {
            const ret = arg0.maxStorageTexturesPerShaderStage;
            return ret;
        },
        __wbg_maxTextureArrayLayers_58e9d2886a4b0add: function(arg0) {
            const ret = arg0.maxTextureArrayLayers;
            return ret;
        },
        __wbg_maxTextureDimension1D_5a1e99864203f07b: function(arg0) {
            const ret = arg0.maxTextureDimension1D;
            return ret;
        },
        __wbg_maxTextureDimension2D_aa34e0d100f5a7f2: function(arg0) {
            const ret = arg0.maxTextureDimension2D;
            return ret;
        },
        __wbg_maxTextureDimension3D_6aaea51c6d7a9419: function(arg0) {
            const ret = arg0.maxTextureDimension3D;
            return ret;
        },
        __wbg_maxUniformBufferBindingSize_37848d298b8c6776: function(arg0) {
            const ret = arg0.maxUniformBufferBindingSize;
            return ret;
        },
        __wbg_maxUniformBuffersPerShaderStage_492a0b7cb16b7933: function(arg0) {
            const ret = arg0.maxUniformBuffersPerShaderStage;
            return ret;
        },
        __wbg_maxVertexAttributes_0c72c6ed8119a209: function(arg0) {
            const ret = arg0.maxVertexAttributes;
            return ret;
        },
        __wbg_maxVertexBufferArrayStride_4aafc891cbb65b62: function(arg0) {
            const ret = arg0.maxVertexBufferArrayStride;
            return ret;
        },
        __wbg_maxVertexBuffers_38953892261a41bf: function(arg0) {
            const ret = arg0.maxVertexBuffers;
            return ret;
        },
        __wbg_minStorageBufferOffsetAlignment_6a3c39f4ad7f4951: function(arg0) {
            const ret = arg0.minStorageBufferOffsetAlignment;
            return ret;
        },
        __wbg_minUniformBufferOffsetAlignment_69446cf939c0dbd6: function(arg0) {
            const ret = arg0.minUniformBufferOffsetAlignment;
            return ret;
        },
        __wbg_navigator_9641ab32fa612dd1: function(arg0) {
            const ret = arg0.navigator;
            return ret;
        },
        __wbg_navigator_c17f443a6fe5d38d: function(arg0) {
            const ret = arg0.navigator;
            return ret;
        },
        __wbg_new_2bfd0f45e60518b1: function() { return handleError(function (arg0, arg1) {
            const ret = new OffscreenCanvas(arg0 >>> 0, arg1 >>> 0);
            return ret;
        }, arguments); },
        __wbg_new_bb74001155cb8ca8: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_new_cd4348290afae586: function() {
            const ret = new Object();
            return ret;
        },
        __wbg_new_typed_6b60b99917da27d6: function() {
            const ret = new Object();
            return ret;
        },
        __wbg_new_typed_e09da9dae6ee5935: function(arg0, arg1) {
            try {
                var state0 = {a: arg0, b: arg1};
                var cb0 = (arg0, arg1) => {
                    const a = state0.a;
                    state0.a = 0;
                    try {
                        return wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___js_sys_5bea744599f60a7b___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined___js_sys_5bea744599f60a7b___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined_______true_(a, state0.b, arg0, arg1);
                    } finally {
                        state0.a = a;
                    }
                };
                const ret = new Promise(cb0);
                return ret;
            } finally {
                state0.a = 0;
            }
        },
        __wbg_new_with_byte_offset_and_length_3cd32055a417f095: function(arg0, arg1, arg2) {
            const ret = new Uint8Array(arg0, arg1 >>> 0, arg2 >>> 0);
            return ret;
        },
        __wbg_next_af5ac6a08bb0a717: function() { return handleError(function (arg0) {
            const ret = arg0.next();
            return ret;
        }, arguments); },
        __wbg_onSubmittedWorkDone_c3071df8f9e882bb: function(arg0) {
            const ret = arg0.onSubmittedWorkDone();
            return ret;
        },
        __wbg_prototypesetcall_13162965d1fe7aa3: function(arg0, arg1, arg2) {
            Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
        },
        __wbg_querySelectorAll_6c1bd81d448fb480: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.querySelectorAll(getStringFromWasm0(arg1, arg2));
            return ret;
        }, arguments); },
        __wbg_queueMicrotask_1e8503a8a690f0a3: function(arg0) {
            const ret = arg0.queueMicrotask;
            return ret;
        },
        __wbg_queueMicrotask_4a1a4d8dd332373b: function(arg0) {
            queueMicrotask(arg0);
        },
        __wbg_queue_2fe18f51dae24ad8: function(arg0) {
            const ret = arg0.queue;
            return ret;
        },
        __wbg_requestAdapter_585159593620fb46: function(arg0, arg1) {
            const ret = arg0.requestAdapter(arg1);
            return ret;
        },
        __wbg_requestDevice_e45d8656c8ce010d: function(arg0, arg1) {
            const ret = arg0.requestDevice(arg1);
            return ret;
        },
        __wbg_resolve_dbf78ab4942478b0: function(arg0) {
            const ret = Promise.resolve(arg0);
            return ret;
        },
        __wbg_setBindGroup_1c631d224e86f4ff: function(arg0, arg1, arg2) {
            arg0.setBindGroup(arg1 >>> 0, arg2);
        },
        __wbg_setIndexBuffer_ca6593b4735d4af1: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.setIndexBuffer(arg1, __wbindgen_enum_GpuIndexFormat[arg2], arg3, arg4);
        },
        __wbg_setPipeline_6d973f4b18cd7b1d: function(arg0, arg1) {
            arg0.setPipeline(arg1);
        },
        __wbg_setScissorRect_c4005658236ea3ca: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.setScissorRect(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4 >>> 0);
        },
        __wbg_setVertexBuffer_6986cd9a499052ce: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.setVertexBuffer(arg1 >>> 0, arg2, arg3, arg4);
        },
        __wbg_setVertexBuffer_cde9ec4cabcf11bd: function(arg0, arg1, arg2, arg3) {
            arg0.setVertexBuffer(arg1 >>> 0, arg2, arg3);
        },
        __wbg_setViewport_b941d8687b244678: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
            arg0.setViewport(arg1, arg2, arg3, arg4, arg5, arg6);
        },
        __wbg_set_118fefd528ab0a79: function(arg0, arg1, arg2) {
            arg0.set(arg1, arg2 >>> 0);
        },
        __wbg_set_2793479888329cb6: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = Reflect.set(arg0, arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_set_a_c10584fce6626ad0: function(arg0, arg1) {
            arg0.a = arg1;
        },
        __wbg_set_access_765ccaa76b436f54: function(arg0, arg1) {
            arg0.access = __wbindgen_enum_GpuStorageTextureAccess[arg1];
        },
        __wbg_set_address_mode_u_9d4a6b7fb12d52c7: function(arg0, arg1) {
            arg0.addressModeU = __wbindgen_enum_GpuAddressMode[arg1];
        },
        __wbg_set_address_mode_v_c4df7f3bcc066f7e: function(arg0, arg1) {
            arg0.addressModeV = __wbindgen_enum_GpuAddressMode[arg1];
        },
        __wbg_set_address_mode_w_99ce5a7913ce52d9: function(arg0, arg1) {
            arg0.addressModeW = __wbindgen_enum_GpuAddressMode[arg1];
        },
        __wbg_set_alpha_9c6632a72ce86d83: function(arg0, arg1) {
            arg0.alpha = arg1;
        },
        __wbg_set_alpha_mode_4646987756aa5ff8: function(arg0, arg1) {
            arg0.alphaMode = __wbindgen_enum_GpuCanvasAlphaMode[arg1];
        },
        __wbg_set_alpha_to_coverage_enabled_4bcb9e56effd3121: function(arg0, arg1) {
            arg0.alphaToCoverageEnabled = arg1 !== 0;
        },
        __wbg_set_array_layer_count_d5f69c3e84dbebab: function(arg0, arg1) {
            arg0.arrayLayerCount = arg1 >>> 0;
        },
        __wbg_set_array_stride_f64_8d8f69d2fab3e457: function(arg0, arg1) {
            arg0.arrayStride = arg1;
        },
        __wbg_set_aspect_537204792f1b8363: function(arg0, arg1) {
            arg0.aspect = __wbindgen_enum_GpuTextureAspect[arg1];
        },
        __wbg_set_aspect_cc2c0aaff9e71e54: function(arg0, arg1) {
            arg0.aspect = __wbindgen_enum_GpuTextureAspect[arg1];
        },
        __wbg_set_attributes_2a97cc1ef0b33ffc: function(arg0, arg1, arg2) {
            arg0.attributes = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_b_a82811c292445be8: function(arg0, arg1) {
            arg0.b = arg1;
        },
        __wbg_set_base_array_layer_e4ff992dae3d0af4: function(arg0, arg1) {
            arg0.baseArrayLayer = arg1 >>> 0;
        },
        __wbg_set_base_mip_level_38d21b3f72b1110b: function(arg0, arg1) {
            arg0.baseMipLevel = arg1 >>> 0;
        },
        __wbg_set_beginning_of_pass_write_index_5760dd556c807a29: function(arg0, arg1) {
            arg0.beginningOfPassWriteIndex = arg1 >>> 0;
        },
        __wbg_set_bind_group_layouts_5329f6a47819b2e9: function(arg0, arg1, arg2) {
            arg0.bindGroupLayouts = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_binding_2a0bed71de1fe704: function(arg0, arg1) {
            arg0.binding = arg1 >>> 0;
        },
        __wbg_set_binding_3d9d4b7a26fe2e2e: function(arg0, arg1) {
            arg0.binding = arg1 >>> 0;
        },
        __wbg_set_blend_c5091558527de73c: function(arg0, arg1) {
            arg0.blend = arg1;
        },
        __wbg_set_buffer_49291c4c965118d4: function(arg0, arg1) {
            arg0.buffer = arg1;
        },
        __wbg_set_buffer_e86e1d2625f898de: function(arg0, arg1) {
            arg0.buffer = arg1;
        },
        __wbg_set_buffer_f3cfae17d1ada91e: function(arg0, arg1) {
            arg0.buffer = arg1;
        },
        __wbg_set_buffers_c84a904e0bd1b2cd: function(arg0, arg1, arg2) {
            arg0.buffers = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_bytes_per_row_0cbf6907d85f9345: function(arg0, arg1) {
            arg0.bytesPerRow = arg1 >>> 0;
        },
        __wbg_set_bytes_per_row_c107816902d500cd: function(arg0, arg1) {
            arg0.bytesPerRow = arg1 >>> 0;
        },
        __wbg_set_clear_value_gpu_color_dict_6d8d4f520f17daaf: function(arg0, arg1) {
            arg0.clearValue = arg1;
        },
        __wbg_set_code_b90c14daa54c8978: function(arg0, arg1, arg2) {
            arg0.code = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_color_6a9a7410beffe72a: function(arg0, arg1) {
            arg0.color = arg1;
        },
        __wbg_set_color_attachments_04ae6872abb7067a: function(arg0, arg1, arg2) {
            arg0.colorAttachments = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_compare_0212c3277af6a7ce: function(arg0, arg1) {
            arg0.compare = __wbindgen_enum_GpuCompareFunction[arg1];
        },
        __wbg_set_compare_b3ab6e1379b9c302: function(arg0, arg1) {
            arg0.compare = __wbindgen_enum_GpuCompareFunction[arg1];
        },
        __wbg_set_count_99df4fb7fab8a7e1: function(arg0, arg1) {
            arg0.count = arg1 >>> 0;
        },
        __wbg_set_cull_mode_e5c61bf18a070412: function(arg0, arg1) {
            arg0.cullMode = __wbindgen_enum_GpuCullMode[arg1];
        },
        __wbg_set_default_queue_36841423ab02cc9c: function(arg0, arg1) {
            arg0.defaultQueue = arg1;
        },
        __wbg_set_depth_bias_8cc1a4153fa45e08: function(arg0, arg1) {
            arg0.depthBias = arg1;
        },
        __wbg_set_depth_bias_clamp_adff2fd4226c3fb0: function(arg0, arg1) {
            arg0.depthBiasClamp = arg1;
        },
        __wbg_set_depth_bias_slope_scale_eb5780a9cdfa55c3: function(arg0, arg1) {
            arg0.depthBiasSlopeScale = arg1;
        },
        __wbg_set_depth_clear_value_5ddc7445f95b1e8c: function(arg0, arg1) {
            arg0.depthClearValue = arg1;
        },
        __wbg_set_depth_compare_7e3a3aeacdfc7d7a: function(arg0, arg1) {
            arg0.depthCompare = __wbindgen_enum_GpuCompareFunction[arg1];
        },
        __wbg_set_depth_fail_op_0f75cea1fbd4de95: function(arg0, arg1) {
            arg0.depthFailOp = __wbindgen_enum_GpuStencilOperation[arg1];
        },
        __wbg_set_depth_load_op_cd9399b2a1aeb27f: function(arg0, arg1) {
            arg0.depthLoadOp = __wbindgen_enum_GpuLoadOp[arg1];
        },
        __wbg_set_depth_or_array_layers_11191d450172560c: function(arg0, arg1) {
            arg0.depthOrArrayLayers = arg1 >>> 0;
        },
        __wbg_set_depth_read_only_8e101643b4dc6800: function(arg0, arg1) {
            arg0.depthReadOnly = arg1 !== 0;
        },
        __wbg_set_depth_slice_2b16593e80eed989: function(arg0, arg1) {
            arg0.depthSlice = arg1 >>> 0;
        },
        __wbg_set_depth_stencil_729bfbca84f81e1d: function(arg0, arg1) {
            arg0.depthStencil = arg1;
        },
        __wbg_set_depth_stencil_attachment_b5435d602eae5c49: function(arg0, arg1) {
            arg0.depthStencilAttachment = arg1;
        },
        __wbg_set_depth_store_op_4b18cf06aca55f0d: function(arg0, arg1) {
            arg0.depthStoreOp = __wbindgen_enum_GpuStoreOp[arg1];
        },
        __wbg_set_depth_write_enabled_7f0e4a32c951cb7c: function(arg0, arg1) {
            arg0.depthWriteEnabled = arg1 !== 0;
        },
        __wbg_set_device_e1989a9753656b32: function(arg0, arg1) {
            arg0.device = arg1;
        },
        __wbg_set_dimension_315cda9b2b3e0cb5: function(arg0, arg1) {
            arg0.dimension = __wbindgen_enum_GpuTextureViewDimension[arg1];
        },
        __wbg_set_dimension_b2b546bc12deb9d8: function(arg0, arg1) {
            arg0.dimension = __wbindgen_enum_GpuTextureDimension[arg1];
        },
        __wbg_set_dst_factor_342de52a23947801: function(arg0, arg1) {
            arg0.dstFactor = __wbindgen_enum_GpuBlendFactor[arg1];
        },
        __wbg_set_end_of_pass_write_index_38547bb3bf00561d: function(arg0, arg1) {
            arg0.endOfPassWriteIndex = arg1 >>> 0;
        },
        __wbg_set_entries_83553e0d824e7225: function(arg0, arg1, arg2) {
            arg0.entries = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_entries_a81c802d23f96bf0: function(arg0, arg1, arg2) {
            arg0.entries = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_entry_point_2b818b2b46a795a3: function(arg0, arg1, arg2) {
            arg0.entryPoint = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_entry_point_5ae0e66efbe4160a: function(arg0, arg1, arg2) {
            arg0.entryPoint = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_external_texture_13401fa1bd40c47a: function(arg0, arg1) {
            arg0.externalTexture = arg1;
        },
        __wbg_set_fail_op_6c342d0f685f7b1e: function(arg0, arg1) {
            arg0.failOp = __wbindgen_enum_GpuStencilOperation[arg1];
        },
        __wbg_set_format_0e9595f136034b67: function(arg0, arg1) {
            arg0.format = __wbindgen_enum_GpuTextureFormat[arg1];
        },
        __wbg_set_format_1bcb69a0005dc591: function(arg0, arg1) {
            arg0.format = __wbindgen_enum_GpuTextureFormat[arg1];
        },
        __wbg_set_format_529223e60c23e379: function(arg0, arg1) {
            arg0.format = __wbindgen_enum_GpuTextureFormat[arg1];
        },
        __wbg_set_format_595df81b8b690c02: function(arg0, arg1) {
            arg0.format = __wbindgen_enum_GpuTextureFormat[arg1];
        },
        __wbg_set_format_866d67f28c039002: function(arg0, arg1) {
            arg0.format = __wbindgen_enum_GpuTextureFormat[arg1];
        },
        __wbg_set_format_a5701fc343b21d86: function(arg0, arg1) {
            arg0.format = __wbindgen_enum_GpuTextureFormat[arg1];
        },
        __wbg_set_format_ebf9d567b8d4afc2: function(arg0, arg1) {
            arg0.format = __wbindgen_enum_GpuVertexFormat[arg1];
        },
        __wbg_set_fragment_fd5c7bab9a6111cf: function(arg0, arg1) {
            arg0.fragment = arg1;
        },
        __wbg_set_front_face_138688a8c1b3cfde: function(arg0, arg1) {
            arg0.frontFace = __wbindgen_enum_GpuFrontFace[arg1];
        },
        __wbg_set_g_3cd552413d0102bd: function(arg0, arg1) {
            arg0.g = arg1;
        },
        __wbg_set_has_dynamic_offset_164fb4a2b4721362: function(arg0, arg1) {
            arg0.hasDynamicOffset = arg1 !== 0;
        },
        __wbg_set_height_3ca3c1399affb821: function(arg0, arg1) {
            arg0.height = arg1 >>> 0;
        },
        __wbg_set_height_ae0610d318c3428c: function(arg0, arg1) {
            arg0.height = arg1 >>> 0;
        },
        __wbg_set_height_ae24c2f7d580ae0a: function(arg0, arg1) {
            arg0.height = arg1 >>> 0;
        },
        __wbg_set_label_1e222b35c5da959d: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_3128cf7873e92d5b: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_31c19a3edc4c1ffc: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_496e885ab069e462: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_510a72e0966ccd97: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_526028252d40d174: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_57f38231237c863c: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_5b17d3ac9a5e25bc: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_5ccf8db37baa30a5: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_62dea017efeb3cd5: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_7f5e4047ed2f8586: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_8b7500efde338eae: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_aa73a21a4115eae3: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_label_bf51a1d84477ec41: function(arg0, arg1, arg2) {
            arg0.label = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_layout_a74188e1dbdc0fe9: function(arg0, arg1) {
            arg0.layout = arg1;
        },
        __wbg_set_layout_d8388bf40a3a730e: function(arg0, arg1) {
            arg0.layout = arg1;
        },
        __wbg_set_layout_gpu_auto_layout_mode_7875511e8e2273e6: function(arg0, arg1) {
            arg0.layout = __wbindgen_enum_GpuAutoLayoutMode[arg1];
        },
        __wbg_set_load_op_1ecb0b9b70a47c27: function(arg0, arg1) {
            arg0.loadOp = __wbindgen_enum_GpuLoadOp[arg1];
        },
        __wbg_set_lod_max_clamp_a9fc529c572a529b: function(arg0, arg1) {
            arg0.lodMaxClamp = arg1;
        },
        __wbg_set_lod_min_clamp_73afd2563305d99e: function(arg0, arg1) {
            arg0.lodMinClamp = arg1;
        },
        __wbg_set_mag_filter_6ff069574e3892b0: function(arg0, arg1) {
            arg0.magFilter = __wbindgen_enum_GpuFilterMode[arg1];
        },
        __wbg_set_mapped_at_creation_0616361b10981ac1: function(arg0, arg1) {
            arg0.mappedAtCreation = arg1 !== 0;
        },
        __wbg_set_mask_d62af41b26ab9327: function(arg0, arg1) {
            arg0.mask = arg1 >>> 0;
        },
        __wbg_set_max_anisotropy_6a86b14f3eb2a719: function(arg0, arg1) {
            arg0.maxAnisotropy = arg1;
        },
        __wbg_set_min_binding_size_f64_d8b4e8185b1ce74d: function(arg0, arg1) {
            arg0.minBindingSize = arg1;
        },
        __wbg_set_min_filter_d96dbb8a914e7388: function(arg0, arg1) {
            arg0.minFilter = __wbindgen_enum_GpuFilterMode[arg1];
        },
        __wbg_set_mip_level_count_fe07e6f279d6da19: function(arg0, arg1) {
            arg0.mipLevelCount = arg1 >>> 0;
        },
        __wbg_set_mip_level_count_fef47599c44e4c82: function(arg0, arg1) {
            arg0.mipLevelCount = arg1 >>> 0;
        },
        __wbg_set_mip_level_db088ef5b22ed2c3: function(arg0, arg1) {
            arg0.mipLevel = arg1 >>> 0;
        },
        __wbg_set_mipmap_filter_f96145b9e64d5e29: function(arg0, arg1) {
            arg0.mipmapFilter = __wbindgen_enum_GpuMipmapFilterMode[arg1];
        },
        __wbg_set_mode_425a90c9485509d3: function(arg0, arg1) {
            arg0.mode = __wbindgen_enum_GpuCanvasToneMappingMode[arg1];
        },
        __wbg_set_module_8941a7db834daaf3: function(arg0, arg1) {
            arg0.module = arg1;
        },
        __wbg_set_module_8f8c2144065dccb9: function(arg0, arg1) {
            arg0.module = arg1;
        },
        __wbg_set_multisample_139ca36fe0605f42: function(arg0, arg1) {
            arg0.multisample = arg1;
        },
        __wbg_set_multisampled_d6ed016fc0043a05: function(arg0, arg1) {
            arg0.multisampled = arg1 !== 0;
        },
        __wbg_set_offset_f64_0a6e44a63de4bac0: function(arg0, arg1) {
            arg0.offset = arg1;
        },
        __wbg_set_offset_f64_5cd06bf157c77e30: function(arg0, arg1) {
            arg0.offset = arg1;
        },
        __wbg_set_offset_f64_bc71ee6fddd1fb17: function(arg0, arg1) {
            arg0.offset = arg1;
        },
        __wbg_set_offset_f64_d8651db8fd8ed00b: function(arg0, arg1) {
            arg0.offset = arg1;
        },
        __wbg_set_operation_db4a536bc52f6dae: function(arg0, arg1) {
            arg0.operation = __wbindgen_enum_GpuBlendOperation[arg1];
        },
        __wbg_set_origin_gpu_origin_3d_dict_097019584e936064: function(arg0, arg1) {
            arg0.origin = arg1;
        },
        __wbg_set_pass_op_b17feb07de60d284: function(arg0, arg1) {
            arg0.passOp = __wbindgen_enum_GpuStencilOperation[arg1];
        },
        __wbg_set_power_preference_5c924792c0b7d1a5: function(arg0, arg1) {
            arg0.powerPreference = __wbindgen_enum_GpuPowerPreference[arg1];
        },
        __wbg_set_primitive_a63d47cd359ade98: function(arg0, arg1) {
            arg0.primitive = arg1;
        },
        __wbg_set_query_set_492cb67282ac7efd: function(arg0, arg1) {
            arg0.querySet = arg1;
        },
        __wbg_set_r_60e468c45c11fe98: function(arg0, arg1) {
            arg0.r = arg1;
        },
        __wbg_set_required_features_c44faf98b88d8c08: function(arg0, arg1, arg2) {
            arg0.requiredFeatures = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_required_limits_e2c075dba989e66d: function(arg0, arg1) {
            arg0.requiredLimits = arg1;
        },
        __wbg_set_resolve_target_gpu_texture_view_8a94cc2f0fa03806: function(arg0, arg1) {
            arg0.resolveTarget = arg1;
        },
        __wbg_set_resource_e4f3d29c3864a285: function(arg0, arg1) {
            arg0.resource = arg1;
        },
        __wbg_set_resource_gpu_buffer_binding_f2479c87d3e760af: function(arg0, arg1) {
            arg0.resource = arg1;
        },
        __wbg_set_resource_gpu_external_texture_e8df66e0fcb42bd6: function(arg0, arg1) {
            arg0.resource = arg1;
        },
        __wbg_set_resource_gpu_texture_view_8bb84664b75cd0f5: function(arg0, arg1) {
            arg0.resource = arg1;
        },
        __wbg_set_rows_per_image_b6217b6cb2ec075d: function(arg0, arg1) {
            arg0.rowsPerImage = arg1 >>> 0;
        },
        __wbg_set_rows_per_image_cd70873e76774ece: function(arg0, arg1) {
            arg0.rowsPerImage = arg1 >>> 0;
        },
        __wbg_set_sample_count_f7cddcd3728eda9d: function(arg0, arg1) {
            arg0.sampleCount = arg1 >>> 0;
        },
        __wbg_set_sample_type_211f00b57d41bf06: function(arg0, arg1) {
            arg0.sampleType = __wbindgen_enum_GpuTextureSampleType[arg1];
        },
        __wbg_set_sampler_23763dc73f0bab3d: function(arg0, arg1) {
            arg0.sampler = arg1;
        },
        __wbg_set_shader_location_4fa3247172ad948b: function(arg0, arg1) {
            arg0.shaderLocation = arg1 >>> 0;
        },
        __wbg_set_size_f64_022e714b45b83beb: function(arg0, arg1) {
            arg0.size = arg1;
        },
        __wbg_set_size_f64_9f13972c2ee3222a: function(arg0, arg1) {
            arg0.size = arg1;
        },
        __wbg_set_size_gpu_extent_3d_dict_d5012481f53e341b: function(arg0, arg1) {
            arg0.size = arg1;
        },
        __wbg_set_src_factor_8d9aaf6b8f9272ee: function(arg0, arg1) {
            arg0.srcFactor = __wbindgen_enum_GpuBlendFactor[arg1];
        },
        __wbg_set_stencil_back_8326bd82f1da7921: function(arg0, arg1) {
            arg0.stencilBack = arg1;
        },
        __wbg_set_stencil_clear_value_46dba0a9445d0b04: function(arg0, arg1) {
            arg0.stencilClearValue = arg1 >>> 0;
        },
        __wbg_set_stencil_front_575bafa45e8771d7: function(arg0, arg1) {
            arg0.stencilFront = arg1;
        },
        __wbg_set_stencil_load_op_79497f0241045cfd: function(arg0, arg1) {
            arg0.stencilLoadOp = __wbindgen_enum_GpuLoadOp[arg1];
        },
        __wbg_set_stencil_read_mask_87d971c444123137: function(arg0, arg1) {
            arg0.stencilReadMask = arg1 >>> 0;
        },
        __wbg_set_stencil_read_only_fa00b471cdfbdf2c: function(arg0, arg1) {
            arg0.stencilReadOnly = arg1 !== 0;
        },
        __wbg_set_stencil_store_op_6c546a97e2c32943: function(arg0, arg1) {
            arg0.stencilStoreOp = __wbindgen_enum_GpuStoreOp[arg1];
        },
        __wbg_set_stencil_write_mask_47e59137a091b37c: function(arg0, arg1) {
            arg0.stencilWriteMask = arg1 >>> 0;
        },
        __wbg_set_step_mode_4282ed7515adb6ee: function(arg0, arg1) {
            arg0.stepMode = __wbindgen_enum_GpuVertexStepMode[arg1];
        },
        __wbg_set_storage_texture_9c4a1180856c82b6: function(arg0, arg1) {
            arg0.storageTexture = arg1;
        },
        __wbg_set_store_op_1fe727a8c941ca31: function(arg0, arg1) {
            arg0.storeOp = __wbindgen_enum_GpuStoreOp[arg1];
        },
        __wbg_set_strip_index_format_50f7945f2327bb2d: function(arg0, arg1) {
            arg0.stripIndexFormat = __wbindgen_enum_GpuIndexFormat[arg1];
        },
        __wbg_set_swizzle_8e43a403799f06f9: function(arg0, arg1, arg2) {
            arg0.swizzle = getStringFromWasm0(arg1, arg2);
        },
        __wbg_set_targets_cf244a380cf7fdbb: function(arg0, arg1, arg2) {
            arg0.targets = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_texture_996d791f1f9a8b68: function(arg0, arg1) {
            arg0.texture = arg1;
        },
        __wbg_set_texture_cb63e74fbc1881b2: function(arg0, arg1) {
            arg0.texture = arg1;
        },
        __wbg_set_timestamp_writes_8e405402c9aa6a30: function(arg0, arg1) {
            arg0.timestampWrites = arg1;
        },
        __wbg_set_tone_mapping_49e57d30c4e2b9d8: function(arg0, arg1) {
            arg0.toneMapping = arg1;
        },
        __wbg_set_topology_d0d6b2cf48db34a3: function(arg0, arg1) {
            arg0.topology = __wbindgen_enum_GpuPrimitiveTopology[arg1];
        },
        __wbg_set_type_31e20f0b61e50f2e: function(arg0, arg1) {
            arg0.type = __wbindgen_enum_GpuSamplerBindingType[arg1];
        },
        __wbg_set_type_8dbdcbfa0280e69f: function(arg0, arg1) {
            arg0.type = __wbindgen_enum_GpuBufferBindingType[arg1];
        },
        __wbg_set_unclipped_depth_6767e627784c6031: function(arg0, arg1) {
            arg0.unclippedDepth = arg1 !== 0;
        },
        __wbg_set_usage_7b0866ec354636cd: function(arg0, arg1) {
            arg0.usage = arg1 >>> 0;
        },
        __wbg_set_usage_b2285d12a5563fad: function(arg0, arg1) {
            arg0.usage = arg1 >>> 0;
        },
        __wbg_set_usage_c8b7e3dd0386c7f2: function(arg0, arg1) {
            arg0.usage = arg1 >>> 0;
        },
        __wbg_set_usage_ca7d785db4180589: function(arg0, arg1) {
            arg0.usage = arg1 >>> 0;
        },
        __wbg_set_vertex_a6a70b2046ef0ae3: function(arg0, arg1) {
            arg0.vertex = arg1;
        },
        __wbg_set_view_dimension_5ea01bec4c723843: function(arg0, arg1) {
            arg0.viewDimension = __wbindgen_enum_GpuTextureViewDimension[arg1];
        },
        __wbg_set_view_dimension_9f23d7f33f12b18f: function(arg0, arg1) {
            arg0.viewDimension = __wbindgen_enum_GpuTextureViewDimension[arg1];
        },
        __wbg_set_view_formats_55eb8a43bfe505a8: function(arg0, arg1, arg2) {
            arg0.viewFormats = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_view_formats_77b2cc2d6f82e949: function(arg0, arg1, arg2) {
            arg0.viewFormats = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_view_gpu_texture_view_2d1c9764e64335da: function(arg0, arg1) {
            arg0.view = arg1;
        },
        __wbg_set_view_gpu_texture_view_5b749199acf98274: function(arg0, arg1) {
            arg0.view = arg1;
        },
        __wbg_set_visibility_d8ea3574e0e137eb: function(arg0, arg1) {
            arg0.visibility = arg1 >>> 0;
        },
        __wbg_set_width_5f89a551b5472887: function(arg0, arg1) {
            arg0.width = arg1 >>> 0;
        },
        __wbg_set_width_dd4c83e1ef206e79: function(arg0, arg1) {
            arg0.width = arg1 >>> 0;
        },
        __wbg_set_width_eb3001e1dcabb909: function(arg0, arg1) {
            arg0.width = arg1 >>> 0;
        },
        __wbg_set_write_mask_9b151e942e8fef96: function(arg0, arg1) {
            arg0.writeMask = arg1 >>> 0;
        },
        __wbg_set_x_e1dd17c522389a59: function(arg0, arg1) {
            arg0.x = arg1 >>> 0;
        },
        __wbg_set_y_3d6c599a88a9d48b: function(arg0, arg1) {
            arg0.y = arg1 >>> 0;
        },
        __wbg_set_z_44dae2609d70b666: function(arg0, arg1) {
            arg0.z = arg1 >>> 0;
        },
        __wbg_stack_575c4e0918581b9c: function(arg0, arg1) {
            const ret = arg1.stack;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_static_accessor_GLOBAL_THIS_003ee833af9699fc: function() {
            const ret = typeof globalThis === 'undefined' ? undefined : globalThis;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_GLOBAL_e4293fb22cbe77da: function() {
            const ret = typeof global === 'undefined' ? undefined : global;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_SELF_53bb20457401453d: function() {
            const ret = typeof self === 'undefined' ? undefined : self;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_WINDOW_b5e0810bfecb7feb: function() {
            const ret = typeof window === 'undefined' ? undefined : window;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_subgroupMaxSize_032c175c9ace1bf4: function(arg0) {
            const ret = arg0.subgroupMaxSize;
            return ret;
        },
        __wbg_subgroupMinSize_03ce92546475196b: function(arg0) {
            const ret = arg0.subgroupMinSize;
            return ret;
        },
        __wbg_submit_8d87f9cb410e6352: function(arg0, arg1, arg2) {
            arg0.submit(getArrayJsValueViewFromWasm0(arg1, arg2));
        },
        __wbg_then_656f253a5dd7d8ea: function(arg0, arg1, arg2) {
            const ret = arg0.then(arg1, arg2);
            return ret;
        },
        __wbg_then_e3f7f2d365708be8: function(arg0, arg1) {
            const ret = arg0.then(arg1);
            return ret;
        },
        __wbg_unconfigure_9b44be57c8467275: function(arg0) {
            arg0.unconfigure();
        },
        __wbg_unmap_48f231ef442cb798: function(arg0) {
            arg0.unmap();
        },
        __wbg_value_e0f328965e184931: function(arg0) {
            const ret = arg0.value;
            return ret;
        },
        __wbg_values_b379e8ec60e0ea71: function(arg0) {
            const ret = arg0.values();
            return ret;
        },
        __wbg_warn_228ff2257384d295: function(arg0) {
            console.warn(arg0);
        },
        __wbg_writeBuffer_9e17fa50d69736ec: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
            arg0.writeBuffer(arg1, arg2, getArrayU8FromWasm0(arg3, arg4), arg5, arg6);
        }, arguments); },
        __wbg_writeTexture_79caa0350c508976: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.writeTexture(arg1, getArrayU8FromWasm0(arg2, arg3), arg4, arg5);
        }, arguments); },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [Externref], shim_idx: 9, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true_);
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [NamedExternref("GPUDevice")], shim_idx: 9, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true__153);
            return ret;
        },
        __wbindgen_generic_0000000000000003: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [NamedExternref("any")], shim_idx: 9, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true__154);
            return ret;
        },
        __wbindgen_generic_0000000000000004: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [NamedExternref("undefined")], shim_idx: 9, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true__155);
            return ret;
        },
        __wbindgen_generic_0000000000000005: function(arg0) {
            // Cast intrinsic for `F64 -> Externref`.
            const ret = arg0;
            return ret;
        },
        __wbindgen_generic_0000000000000006: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(U8)) -> NamedExternref("Uint8Array")`.
            const ret = getArrayU8FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000007: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./engine_webgpu_bg.js": import0,
    };
}

function wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true_(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true_(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true__153(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true__153(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true__154(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true__154(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true__155(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___sys__JsNullable_wgpu_181ebe54264b0beb___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true__155(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___js_sys_5bea744599f60a7b___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined___js_sys_5bea744599f60a7b___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined_______true_(arg0, arg1, arg2, arg3) {
    wasm.wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___js_sys_5bea744599f60a7b___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined___js_sys_5bea744599f60a7b___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined_______true_(arg0, arg1, arg2, arg3);
}


const __wbindgen_enum_GpuAddressMode = ["clamp-to-edge", "repeat", "mirror-repeat"];


const __wbindgen_enum_GpuAutoLayoutMode = ["auto"];


const __wbindgen_enum_GpuBlendFactor = ["zero", "one", "src", "one-minus-src", "src-alpha", "one-minus-src-alpha", "dst", "one-minus-dst", "dst-alpha", "one-minus-dst-alpha", "src-alpha-saturated", "constant", "one-minus-constant", "src1", "one-minus-src1", "src1-alpha", "one-minus-src1-alpha"];


const __wbindgen_enum_GpuBlendOperation = ["add", "subtract", "reverse-subtract", "min", "max"];


const __wbindgen_enum_GpuBufferBindingType = ["uniform", "storage", "read-only-storage"];


const __wbindgen_enum_GpuCanvasAlphaMode = ["opaque", "premultiplied"];


const __wbindgen_enum_GpuCanvasToneMappingMode = ["standard", "extended"];


const __wbindgen_enum_GpuCompareFunction = ["never", "less", "equal", "less-equal", "greater", "not-equal", "greater-equal", "always"];


const __wbindgen_enum_GpuCullMode = ["none", "front", "back"];


const __wbindgen_enum_GpuFilterMode = ["nearest", "linear"];


const __wbindgen_enum_GpuFrontFace = ["ccw", "cw"];


const __wbindgen_enum_GpuIndexFormat = ["uint16", "uint32"];


const __wbindgen_enum_GpuLoadOp = ["load", "clear"];


const __wbindgen_enum_GpuMipmapFilterMode = ["nearest", "linear"];


const __wbindgen_enum_GpuPowerPreference = ["low-power", "high-performance"];


const __wbindgen_enum_GpuPrimitiveTopology = ["point-list", "line-list", "line-strip", "triangle-list", "triangle-strip"];


const __wbindgen_enum_GpuSamplerBindingType = ["filtering", "non-filtering", "comparison"];


const __wbindgen_enum_GpuStencilOperation = ["keep", "zero", "replace", "invert", "increment-clamp", "decrement-clamp", "increment-wrap", "decrement-wrap"];


const __wbindgen_enum_GpuStorageTextureAccess = ["write-only", "read-only", "read-write"];


const __wbindgen_enum_GpuStoreOp = ["store", "discard"];


const __wbindgen_enum_GpuTextureAspect = ["all", "stencil-only", "depth-only"];


const __wbindgen_enum_GpuTextureDimension = ["1d", "2d", "3d"];


const __wbindgen_enum_GpuTextureFormat = ["r8unorm", "r8snorm", "r8uint", "r8sint", "r16unorm", "r16snorm", "r16uint", "r16sint", "r16float", "rg8unorm", "rg8snorm", "rg8uint", "rg8sint", "r32uint", "r32sint", "r32float", "rg16unorm", "rg16snorm", "rg16uint", "rg16sint", "rg16float", "rgba8unorm", "rgba8unorm-srgb", "rgba8snorm", "rgba8uint", "rgba8sint", "bgra8unorm", "bgra8unorm-srgb", "rgb9e5ufloat", "rgb10a2uint", "rgb10a2unorm", "rg11b10ufloat", "rg32uint", "rg32sint", "rg32float", "rgba16unorm", "rgba16snorm", "rgba16uint", "rgba16sint", "rgba16float", "rgba32uint", "rgba32sint", "rgba32float", "stencil8", "depth16unorm", "depth24plus", "depth24plus-stencil8", "depth32float", "depth32float-stencil8", "bc1-rgba-unorm", "bc1-rgba-unorm-srgb", "bc2-rgba-unorm", "bc2-rgba-unorm-srgb", "bc3-rgba-unorm", "bc3-rgba-unorm-srgb", "bc4-r-unorm", "bc4-r-snorm", "bc5-rg-unorm", "bc5-rg-snorm", "bc6h-rgb-ufloat", "bc6h-rgb-float", "bc7-rgba-unorm", "bc7-rgba-unorm-srgb", "etc2-rgb8unorm", "etc2-rgb8unorm-srgb", "etc2-rgb8a1unorm", "etc2-rgb8a1unorm-srgb", "etc2-rgba8unorm", "etc2-rgba8unorm-srgb", "eac-r11unorm", "eac-r11snorm", "eac-rg11unorm", "eac-rg11snorm", "astc-4x4-unorm", "astc-4x4-unorm-srgb", "astc-5x4-unorm", "astc-5x4-unorm-srgb", "astc-5x5-unorm", "astc-5x5-unorm-srgb", "astc-6x5-unorm", "astc-6x5-unorm-srgb", "astc-6x6-unorm", "astc-6x6-unorm-srgb", "astc-8x5-unorm", "astc-8x5-unorm-srgb", "astc-8x6-unorm", "astc-8x6-unorm-srgb", "astc-8x8-unorm", "astc-8x8-unorm-srgb", "astc-10x5-unorm", "astc-10x5-unorm-srgb", "astc-10x6-unorm", "astc-10x6-unorm-srgb", "astc-10x8-unorm", "astc-10x8-unorm-srgb", "astc-10x10-unorm", "astc-10x10-unorm-srgb", "astc-12x10-unorm", "astc-12x10-unorm-srgb", "astc-12x12-unorm", "astc-12x12-unorm-srgb"];


const __wbindgen_enum_GpuTextureSampleType = ["float", "unfilterable-float", "depth", "sint", "uint"];


const __wbindgen_enum_GpuTextureViewDimension = ["1d", "2d", "2d-array", "cube", "cube-array", "3d"];


const __wbindgen_enum_GpuVertexFormat = ["uint8", "uint8x2", "uint8x4", "sint8", "sint8x2", "sint8x4", "unorm8", "unorm8x2", "unorm8x4", "snorm8", "snorm8x2", "snorm8x4", "uint16", "uint16x2", "uint16x4", "sint16", "sint16x2", "sint16x4", "unorm16", "unorm16x2", "unorm16x4", "snorm16", "snorm16x2", "snorm16x4", "float16", "float16x2", "float16x4", "float32", "float32x2", "float32x3", "float32x4", "uint32", "uint32x2", "uint32x3", "uint32x4", "sint32", "sint32x2", "sint32x3", "sint32x4", "unorm10-10-10-2", "unorm8x4-bgra"];


const __wbindgen_enum_GpuVertexStepMode = ["vertex", "instance"];
const EngineFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_engine_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

const CLOSURE_DTORS = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(state => wasm.__wbindgen_destroy_closure(state.a, state.b));

function debugString(val) {
    switch (typeof val) {
        // primitive types
        case 'number':
        case 'boolean':
        case 'undefined':
        return `${val}`;
        case 'string':
        return JSON.stringify(val);
        case 'bigint':
        return `${val}n`;
        case 'symbol':
        return val.description !== undefined
            ? `Symbol(${val.description})`
            : 'Symbol';
        case 'function':
        return typeof val.name === 'string' && val.name !== ''
            ? `Function(${val.name})`
            : 'Function';
        case 'object': {
            if (val === null) {
                return 'null';
            }
            // objects
            if (Array.isArray(val)) {
                return '[' + Array.from(val, debugString).join(', ') + ']';
            }
            // errors
            if (val instanceof Error) {
                return `${val.name}: ${val.message}\n${val.stack}`;
            }

            const toStringOutput = toString.call(val);
            // Test for built-in
            const className = /\[object ([^\]]+)\]/.exec(toStringOutput)?.[1];

            // Failed to match the standard '[object ClassName]'
            if (className === undefined) {
                return toStringOutput;
            }
            if (className === 'Object') {
                // we're a user defined class or Object
                // JSON.stringify avoids problems with cycles, and is generally much
                // easier than looping through ownProperties of `val`.
                try {
                    return 'Object(' + JSON.stringify(val) + ')';
                } catch (_) {
                    return 'Object';
                }
            }
            // TODO we could test for more things here, like `Set`s and `Map`s.
            return className;
        }
        // Per MDN: 'This list of values is exhaustive.'
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof#description
    }
}

function getArrayF32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayJsValueFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    const mem = getDataViewMemory0();
    const result = [];
    for (let i = ptr; i < ptr + 4 * len; i += 4) {
        result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
    }
    wasm.__externref_drop_slice(ptr, len);
    return result;
}

function getArrayJsValueViewFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    const mem = getDataViewMemory0();
    const result = [];
    for (let i = ptr; i < ptr + 4 * len; i += 4) {
        result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
    }
    return result;
}

function getArrayU32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint32ArrayMemory0 = null;
function getUint32ArrayMemory0() {
    if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
        cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
    }
    return cachedUint32ArrayMemory0;
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}

function isLikeNone(x) {
    return x === undefined || x === null;
}

function makeMutClosure(arg0, arg1, f) {
    const state = { a: arg0, b: arg1, cnt: 1 };
    const real = (...args) => {

        // First up with a closure we increment the internal reference
        // count. This ensures that the Rust closure environment won't
        // be deallocated while we're invoking it.
        state.cnt++;
        const a = state.a;
        state.a = 0;
        try {
            return f(a, state.b, ...args);
        } finally {
            state.a = a;
            real._wbg_cb_unref();
        }
    };
    real._wbg_cb_unref = () => {
        if (--state.cnt === 0) {
            wasm.__wbindgen_destroy_closure(state.a, state.b);
            state.a = 0;
            CLOSURE_DTORS.unregister(state);
        }
    };
    CLOSURE_DTORS.register(real, state, state);
    return real;
}

function passArray32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getUint32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getFloat32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayJsValueToWasm0(array, malloc) {
    const ptr = malloc(array.length * 4, 4) >>> 0;
    for (let i = 0; i < array.length; i++) {
        const add = addToExternrefTable0(array[i]);
        getDataViewMemory0().setUint32(ptr + 4 * i, add, true);
    }
    WASM_VECTOR_LEN = array.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedFloat32ArrayMemory0 = null;
    cachedUint32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('/assets/engine_webgpu_bg-p-HUavAl.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
