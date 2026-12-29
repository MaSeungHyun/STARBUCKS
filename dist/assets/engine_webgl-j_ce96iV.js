/* @ts-self-types="./engine_webgl.d.ts" */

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
        __wbg___wbindgen_boolean_get_4f1baf9a00be3c74: function(arg0) {
            const v = arg0;
            const ret = typeof(v) === 'boolean' ? v : undefined;
            return isLikeNone(ret) ? 0xFFFFFF : ret ? 1 : 0;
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
        __wbg___wbindgen_is_undefined_be5b34249ff1fc15: function(arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_number_get_934b640d0889af78: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'number' ? obj : undefined;
            getDataViewMemory0().setFloat64((arg0 >>> 0) + 8 * 1, isLikeNone(ret) ? 0 : ret, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, !isLikeNone(ret), true);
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
        __wbg_activeTexture_45b425a49df733ce: function(arg0, arg1) {
            arg0.activeTexture(arg1 >>> 0);
        },
        __wbg_activeTexture_89cef8c297ad0698: function(arg0, arg1) {
            arg0.activeTexture(arg1 >>> 0);
        },
        __wbg_attachShader_3ed301cc92db59f6: function(arg0, arg1, arg2) {
            arg0.attachShader(arg1, arg2);
        },
        __wbg_attachShader_817dcec9e79fd18f: function(arg0, arg1, arg2) {
            arg0.attachShader(arg1, arg2);
        },
        __wbg_beginQuery_f800947e639433e8: function(arg0, arg1, arg2) {
            arg0.beginQuery(arg1 >>> 0, arg2);
        },
        __wbg_bindAttribLocation_40c41e6185822b52: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.bindAttribLocation(arg1, arg2 >>> 0, getStringFromWasm0(arg3, arg4));
        },
        __wbg_bindAttribLocation_b51bf2d65ded8f70: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.bindAttribLocation(arg1, arg2 >>> 0, getStringFromWasm0(arg3, arg4));
        },
        __wbg_bindBufferRange_da5accbcd5d223ad: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.bindBufferRange(arg1 >>> 0, arg2 >>> 0, arg3, arg4, arg5);
        },
        __wbg_bindBuffer_b3bb001fdbee089a: function(arg0, arg1, arg2) {
            arg0.bindBuffer(arg1 >>> 0, arg2);
        },
        __wbg_bindBuffer_cbc9075f76fffa51: function(arg0, arg1, arg2) {
            arg0.bindBuffer(arg1 >>> 0, arg2);
        },
        __wbg_bindFramebuffer_79534f24b57b7b95: function(arg0, arg1, arg2) {
            arg0.bindFramebuffer(arg1 >>> 0, arg2);
        },
        __wbg_bindFramebuffer_b245cd93a150dd96: function(arg0, arg1, arg2) {
            arg0.bindFramebuffer(arg1 >>> 0, arg2);
        },
        __wbg_bindRenderbuffer_3458a69a6dc55057: function(arg0, arg1, arg2) {
            arg0.bindRenderbuffer(arg1 >>> 0, arg2);
        },
        __wbg_bindRenderbuffer_612f27d9b3b97b9f: function(arg0, arg1, arg2) {
            arg0.bindRenderbuffer(arg1 >>> 0, arg2);
        },
        __wbg_bindSampler_0fb033a6ffd5d7b3: function(arg0, arg1, arg2) {
            arg0.bindSampler(arg1 >>> 0, arg2);
        },
        __wbg_bindTexture_6f822943b2790466: function(arg0, arg1, arg2) {
            arg0.bindTexture(arg1 >>> 0, arg2);
        },
        __wbg_bindTexture_a23350e1b573ddfd: function(arg0, arg1, arg2) {
            arg0.bindTexture(arg1 >>> 0, arg2);
        },
        __wbg_bindVertexArrayOES_5161c1f5b1fea3f9: function(arg0, arg1) {
            arg0.bindVertexArrayOES(arg1);
        },
        __wbg_bindVertexArray_cc64c48bf67ab8d4: function(arg0, arg1) {
            arg0.bindVertexArray(arg1);
        },
        __wbg_blendColor_8631cab46394c93b: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.blendColor(arg1, arg2, arg3, arg4);
        },
        __wbg_blendColor_957c8ddad53063a2: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.blendColor(arg1, arg2, arg3, arg4);
        },
        __wbg_blendEquationSeparate_0dceb23863585a87: function(arg0, arg1, arg2) {
            arg0.blendEquationSeparate(arg1 >>> 0, arg2 >>> 0);
        },
        __wbg_blendEquationSeparate_156fe040a9aebfd6: function(arg0, arg1, arg2) {
            arg0.blendEquationSeparate(arg1 >>> 0, arg2 >>> 0);
        },
        __wbg_blendEquation_847eb360af3b2786: function(arg0, arg1) {
            arg0.blendEquation(arg1 >>> 0);
        },
        __wbg_blendEquation_cd72c0ac181cd88d: function(arg0, arg1) {
            arg0.blendEquation(arg1 >>> 0);
        },
        __wbg_blendFuncSeparate_6db2212299fd7f1e: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.blendFuncSeparate(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4 >>> 0);
        },
        __wbg_blendFuncSeparate_eb9098d760f4a25c: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.blendFuncSeparate(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4 >>> 0);
        },
        __wbg_blendFunc_378a3be8ab6cb7d0: function(arg0, arg1, arg2) {
            arg0.blendFunc(arg1 >>> 0, arg2 >>> 0);
        },
        __wbg_blendFunc_68b4cfb9bd98a13f: function(arg0, arg1, arg2) {
            arg0.blendFunc(arg1 >>> 0, arg2 >>> 0);
        },
        __wbg_blitFramebuffer_d17b7bddf5e86dbc: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
            arg0.blitFramebuffer(arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10 >>> 0);
        },
        __wbg_bufferData_2fb8740d60478bf0: function(arg0, arg1, arg2, arg3) {
            arg0.bufferData(arg1 >>> 0, arg2, arg3 >>> 0);
        },
        __wbg_bufferData_41b591a9f2d502ad: function(arg0, arg1, arg2, arg3) {
            arg0.bufferData(arg1 >>> 0, arg2, arg3 >>> 0);
        },
        __wbg_bufferData_9305dba3ba9cba4e: function(arg0, arg1, arg2, arg3) {
            arg0.bufferData(arg1 >>> 0, arg2, arg3 >>> 0);
        },
        __wbg_bufferData_9eb9c4c5053ac480: function(arg0, arg1, arg2, arg3) {
            arg0.bufferData(arg1 >>> 0, arg2, arg3 >>> 0);
        },
        __wbg_bufferSubData_8acfdcd4b9f7edeb: function(arg0, arg1, arg2, arg3) {
            arg0.bufferSubData(arg1 >>> 0, arg2, arg3);
        },
        __wbg_bufferSubData_9bec93d67e98757e: function(arg0, arg1, arg2, arg3) {
            arg0.bufferSubData(arg1 >>> 0, arg2, arg3);
        },
        __wbg_call_a410eb4b59ed5965: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.call(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_clearBufferfv_474b28c18db287a8: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.clearBufferfv(arg1 >>> 0, arg2, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_clearBufferiv_a89cfdf7da6f2819: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.clearBufferiv(arg1 >>> 0, arg2, getArrayI32FromWasm0(arg3, arg4));
        },
        __wbg_clearBufferuiv_e723936f302725de: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.clearBufferuiv(arg1 >>> 0, arg2, getArrayU32FromWasm0(arg3, arg4));
        },
        __wbg_clearDepth_3417be30229e823a: function(arg0, arg1) {
            arg0.clearDepth(arg1);
        },
        __wbg_clearDepth_3dc1f52f96f29526: function(arg0, arg1) {
            arg0.clearDepth(arg1);
        },
        __wbg_clearStencil_29f687031586f5e6: function(arg0, arg1) {
            arg0.clearStencil(arg1);
        },
        __wbg_clearStencil_59a8a925116b24ec: function(arg0, arg1) {
            arg0.clearStencil(arg1);
        },
        __wbg_clear_3ffa1ed794f92a04: function(arg0, arg1) {
            arg0.clear(arg1 >>> 0);
        },
        __wbg_clear_ccb3d618da90fea3: function(arg0, arg1) {
            arg0.clear(arg1 >>> 0);
        },
        __wbg_clientWaitSync_fee803cb72073198: function(arg0, arg1, arg2, arg3) {
            const ret = arg0.clientWaitSync(arg1, arg2 >>> 0, arg3 >>> 0);
            return ret;
        },
        __wbg_colorMask_24c1b6c3ec53f8c8: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.colorMask(arg1 !== 0, arg2 !== 0, arg3 !== 0, arg4 !== 0);
        },
        __wbg_colorMask_cfc2d619716d01ed: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.colorMask(arg1 !== 0, arg2 !== 0, arg3 !== 0, arg4 !== 0);
        },
        __wbg_compileShader_11eb6754e9b15970: function(arg0, arg1) {
            arg0.compileShader(arg1);
        },
        __wbg_compileShader_54c3771819e6caba: function(arg0, arg1) {
            arg0.compileShader(arg1);
        },
        __wbg_compressedTexSubImage2D_8706ea3fb9e0180c: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
            arg0.compressedTexSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8);
        },
        __wbg_compressedTexSubImage2D_b6a8807f715c2782: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.compressedTexSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8, arg9);
        },
        __wbg_compressedTexSubImage2D_d66b16b23793038b: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
            arg0.compressedTexSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8);
        },
        __wbg_compressedTexSubImage3D_74b7bfbc9a7fc90f: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
            arg0.compressedTexSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10, arg11);
        },
        __wbg_compressedTexSubImage3D_e1d361485803b713: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
            arg0.compressedTexSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10);
        },
        __wbg_copyBufferSubData_b10635982222cbc4: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.copyBufferSubData(arg1 >>> 0, arg2 >>> 0, arg3, arg4, arg5);
        },
        __wbg_copyTexSubImage2D_0cc80bc35bca1d8e: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
            arg0.copyTexSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8);
        },
        __wbg_copyTexSubImage2D_be50078e0f0575f1: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
            arg0.copyTexSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8);
        },
        __wbg_copyTexSubImage3D_e35f615c7c8244ba: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.copyTexSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9);
        },
        __wbg_createBuffer_2c27ad5f899d418d: function(arg0) {
            const ret = arg0.createBuffer();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createBuffer_ca6ca40e9fb13678: function(arg0) {
            const ret = arg0.createBuffer();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createFramebuffer_cdf686778c61014d: function(arg0) {
            const ret = arg0.createFramebuffer();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createFramebuffer_f52399034cb1a200: function(arg0) {
            const ret = arg0.createFramebuffer();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createProgram_de0881c688a8e43b: function(arg0) {
            const ret = arg0.createProgram();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createProgram_ea784724f6f0074f: function(arg0) {
            const ret = arg0.createProgram();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createQuery_8f0481bdf42276b8: function(arg0) {
            const ret = arg0.createQuery();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createRenderbuffer_19c2eec619a37a15: function(arg0) {
            const ret = arg0.createRenderbuffer();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createRenderbuffer_e45c14c918a72668: function(arg0) {
            const ret = arg0.createRenderbuffer();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createSampler_5bc030b64ed02c52: function(arg0) {
            const ret = arg0.createSampler();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createShader_9754a1e4ef374e84: function(arg0, arg1) {
            const ret = arg0.createShader(arg1 >>> 0);
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createShader_d2d90020273cef2b: function(arg0, arg1) {
            const ret = arg0.createShader(arg1 >>> 0);
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createTexture_3287f26407473071: function(arg0) {
            const ret = arg0.createTexture();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createTexture_eec9a1994aabeca7: function(arg0) {
            const ret = arg0.createTexture();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createVertexArrayOES_3eaf087ef22da1cb: function(arg0) {
            const ret = arg0.createVertexArrayOES();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_createVertexArray_1293d2ffa8346be2: function(arg0) {
            const ret = arg0.createVertexArray();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_cullFace_208151a46885a1fa: function(arg0, arg1) {
            arg0.cullFace(arg1 >>> 0);
        },
        __wbg_cullFace_9eaca57652d7ed37: function(arg0, arg1) {
            arg0.cullFace(arg1 >>> 0);
        },
        __wbg_debug_29e5044b8c3730bb: function(arg0) {
            console.debug(arg0);
        },
        __wbg_deleteBuffer_673584ba5a55669d: function(arg0, arg1) {
            arg0.deleteBuffer(arg1);
        },
        __wbg_deleteBuffer_ffa760fd3b0b5ef1: function(arg0, arg1) {
            arg0.deleteBuffer(arg1);
        },
        __wbg_deleteFramebuffer_0ec884f89db72a3e: function(arg0, arg1) {
            arg0.deleteFramebuffer(arg1);
        },
        __wbg_deleteFramebuffer_ffdb1bee4c92ae4c: function(arg0, arg1) {
            arg0.deleteFramebuffer(arg1);
        },
        __wbg_deleteProgram_8c38fff0f4a88dea: function(arg0, arg1) {
            arg0.deleteProgram(arg1);
        },
        __wbg_deleteProgram_c07d952a1b0c1cb6: function(arg0, arg1) {
            arg0.deleteProgram(arg1);
        },
        __wbg_deleteQuery_dfd665f6d8652e22: function(arg0, arg1) {
            arg0.deleteQuery(arg1);
        },
        __wbg_deleteRenderbuffer_3a6e1676ab926e0f: function(arg0, arg1) {
            arg0.deleteRenderbuffer(arg1);
        },
        __wbg_deleteRenderbuffer_895ff607251243a9: function(arg0, arg1) {
            arg0.deleteRenderbuffer(arg1);
        },
        __wbg_deleteSampler_2b73428131e403e1: function(arg0, arg1) {
            arg0.deleteSampler(arg1);
        },
        __wbg_deleteShader_320530dd636bc187: function(arg0, arg1) {
            arg0.deleteShader(arg1);
        },
        __wbg_deleteShader_ac74568b64a1c3c7: function(arg0, arg1) {
            arg0.deleteShader(arg1);
        },
        __wbg_deleteSync_eede535e5826f144: function(arg0, arg1) {
            arg0.deleteSync(arg1);
        },
        __wbg_deleteTexture_1653a9994a44215e: function(arg0, arg1) {
            arg0.deleteTexture(arg1);
        },
        __wbg_deleteTexture_89bd1d49ae4fb309: function(arg0, arg1) {
            arg0.deleteTexture(arg1);
        },
        __wbg_deleteVertexArrayOES_2214ecdf65be031d: function(arg0, arg1) {
            arg0.deleteVertexArrayOES(arg1);
        },
        __wbg_deleteVertexArray_2589b74b67ba20c8: function(arg0, arg1) {
            arg0.deleteVertexArray(arg1);
        },
        __wbg_depthFunc_04abd9f6ff980ba9: function(arg0, arg1) {
            arg0.depthFunc(arg1 >>> 0);
        },
        __wbg_depthFunc_584bfa0174e7628a: function(arg0, arg1) {
            arg0.depthFunc(arg1 >>> 0);
        },
        __wbg_depthMask_276856a569045897: function(arg0, arg1) {
            arg0.depthMask(arg1 !== 0);
        },
        __wbg_depthMask_2ba7e83178c3cec3: function(arg0, arg1) {
            arg0.depthMask(arg1 !== 0);
        },
        __wbg_depthRange_8b4b69a7c91ff92b: function(arg0, arg1, arg2) {
            arg0.depthRange(arg1, arg2);
        },
        __wbg_depthRange_942825e3232596de: function(arg0, arg1, arg2) {
            arg0.depthRange(arg1, arg2);
        },
        __wbg_disableVertexAttribArray_011898581287ef1e: function(arg0, arg1) {
            arg0.disableVertexAttribArray(arg1 >>> 0);
        },
        __wbg_disableVertexAttribArray_5c66375eba552ee7: function(arg0, arg1) {
            arg0.disableVertexAttribArray(arg1 >>> 0);
        },
        __wbg_disable_2ead6c11cefd0322: function(arg0, arg1) {
            arg0.disable(arg1 >>> 0);
        },
        __wbg_disable_8a9e81e6d64d046b: function(arg0, arg1) {
            arg0.disable(arg1 >>> 0);
        },
        __wbg_document_3b5c3071b43e97ee: function(arg0) {
            const ret = arg0.document;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_drawArraysInstancedANGLE_635e10224985b842: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.drawArraysInstancedANGLE(arg1 >>> 0, arg2, arg3, arg4);
        },
        __wbg_drawArraysInstanced_762b36f2147c7a85: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.drawArraysInstanced(arg1 >>> 0, arg2, arg3, arg4);
        },
        __wbg_drawArrays_a9c18db2e94f4a82: function(arg0, arg1, arg2, arg3) {
            arg0.drawArrays(arg1 >>> 0, arg2, arg3);
        },
        __wbg_drawArrays_fe5a51410bfabb5b: function(arg0, arg1, arg2, arg3) {
            arg0.drawArrays(arg1 >>> 0, arg2, arg3);
        },
        __wbg_drawBuffersWEBGL_49c672d0ddcdfe71: function(arg0, arg1) {
            arg0.drawBuffersWEBGL(arg1);
        },
        __wbg_drawBuffers_e296659ce384e721: function(arg0, arg1) {
            arg0.drawBuffers(arg1);
        },
        __wbg_drawElementsInstancedANGLE_470ce8b489eeafa5: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.drawElementsInstancedANGLE(arg1 >>> 0, arg2, arg3 >>> 0, arg4, arg5);
        },
        __wbg_drawElementsInstanced_3240c0c168d6af87: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.drawElementsInstanced(arg1 >>> 0, arg2, arg3 >>> 0, arg4, arg5);
        },
        __wbg_enableVertexAttribArray_d485706ade6bebf8: function(arg0, arg1) {
            arg0.enableVertexAttribArray(arg1 >>> 0);
        },
        __wbg_enableVertexAttribArray_eeecc6185af24227: function(arg0, arg1) {
            arg0.enableVertexAttribArray(arg1 >>> 0);
        },
        __wbg_enable_c3c00565c89d3175: function(arg0, arg1) {
            arg0.enable(arg1 >>> 0);
        },
        __wbg_enable_e955d456ef6b93f7: function(arg0, arg1) {
            arg0.enable(arg1 >>> 0);
        },
        __wbg_endQuery_f052a8f0f3589d3b: function(arg0, arg1) {
            arg0.endQuery(arg1 >>> 0);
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
        __wbg_fenceSync_53f6f24f4bb43d24: function(arg0, arg1, arg2) {
            const ret = arg0.fenceSync(arg1 >>> 0, arg2 >>> 0);
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_finish_783de9bff3b56540: function(arg0) {
            arg0.finish();
        },
        __wbg_finish_abf9726b03095270: function(arg0) {
            arg0.finish();
        },
        __wbg_flush_4911c503a18d091d: function(arg0) {
            arg0.flush();
        },
        __wbg_flush_a9981e0bd1a44897: function(arg0) {
            arg0.flush();
        },
        __wbg_framebufferRenderbuffer_1c89563506a7d0ac: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.framebufferRenderbuffer(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4);
        },
        __wbg_framebufferRenderbuffer_ffaba93222aea77c: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.framebufferRenderbuffer(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4);
        },
        __wbg_framebufferTexture2D_2c69ac0ce67faf7d: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.framebufferTexture2D(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4, arg5);
        },
        __wbg_framebufferTexture2D_b6250a0c37eb48c2: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.framebufferTexture2D(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4, arg5);
        },
        __wbg_framebufferTextureLayer_2f6e24e2dbf9b214: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.framebufferTextureLayer(arg1 >>> 0, arg2 >>> 0, arg3, arg4, arg5);
        },
        __wbg_framebufferTextureMultiviewOVR_63308e847d8b8f6c: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
            arg0.framebufferTextureMultiviewOVR(arg1 >>> 0, arg2 >>> 0, arg3, arg4, arg5, arg6);
        },
        __wbg_frontFace_124bb11a73cc0dd1: function(arg0, arg1) {
            arg0.frontFace(arg1 >>> 0);
        },
        __wbg_frontFace_8bbd77ca3b8f90a6: function(arg0, arg1) {
            arg0.frontFace(arg1 >>> 0);
        },
        __wbg_getBufferSubData_4a9f8244f0e59e63: function(arg0, arg1, arg2, arg3) {
            arg0.getBufferSubData(arg1 >>> 0, arg2, arg3);
        },
        __wbg_getContext_9d32151c28a36ed6: function() { return handleError(function (arg0, arg1, arg2, arg3) {
            const ret = arg0.getContext(getStringFromWasm0(arg1, arg2), arg3);
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        }, arguments); },
        __wbg_getContext_f2ea37484e3f8ff4: function() { return handleError(function (arg0, arg1, arg2, arg3) {
            const ret = arg0.getContext(getStringFromWasm0(arg1, arg2), arg3);
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        }, arguments); },
        __wbg_getExtension_30c10f49f67eb05d: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.getExtension(getStringFromWasm0(arg1, arg2));
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        }, arguments); },
        __wbg_getIndexedParameter_5d1c39ef8e171053: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.getIndexedParameter(arg1 >>> 0, arg2 >>> 0);
            return ret;
        }, arguments); },
        __wbg_getParameter_4c67158a3cef7a34: function() { return handleError(function (arg0, arg1) {
            const ret = arg0.getParameter(arg1 >>> 0);
            return ret;
        }, arguments); },
        __wbg_getParameter_7fbe79a0114e119f: function() { return handleError(function (arg0, arg1) {
            const ret = arg0.getParameter(arg1 >>> 0);
            return ret;
        }, arguments); },
        __wbg_getProgramInfoLog_01799fd7b07b7f3c: function(arg0, arg1, arg2) {
            const ret = arg1.getProgramInfoLog(arg2);
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_getProgramInfoLog_92d61551e1ab39ea: function(arg0, arg1, arg2) {
            const ret = arg1.getProgramInfoLog(arg2);
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_getProgramParameter_1e7562e7d66170c3: function(arg0, arg1, arg2) {
            const ret = arg0.getProgramParameter(arg1, arg2 >>> 0);
            return ret;
        },
        __wbg_getProgramParameter_3edd526f9e5f6c10: function(arg0, arg1, arg2) {
            const ret = arg0.getProgramParameter(arg1, arg2 >>> 0);
            return ret;
        },
        __wbg_getQueryParameter_0beb5dc153d8ca4f: function(arg0, arg1, arg2) {
            const ret = arg0.getQueryParameter(arg1, arg2 >>> 0);
            return ret;
        },
        __wbg_getShaderInfoLog_3cfe5b3e097d0f2d: function(arg0, arg1, arg2) {
            const ret = arg1.getShaderInfoLog(arg2);
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_getShaderInfoLog_8758e8aea7960121: function(arg0, arg1, arg2) {
            const ret = arg1.getShaderInfoLog(arg2);
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_getShaderParameter_a346f74d5ba41c4b: function(arg0, arg1, arg2) {
            const ret = arg0.getShaderParameter(arg1, arg2 >>> 0);
            return ret;
        },
        __wbg_getShaderParameter_fc64069fbc010d19: function(arg0, arg1, arg2) {
            const ret = arg0.getShaderParameter(arg1, arg2 >>> 0);
            return ret;
        },
        __wbg_getSupportedExtensions_f48b337512e8f8ce: function(arg0) {
            const ret = arg0.getSupportedExtensions();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_getSupportedProfiles_b5cc35261935c0c9: function(arg0) {
            const ret = arg0.getSupportedProfiles();
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_getSyncParameter_8b7b36e9efd95806: function(arg0, arg1, arg2) {
            const ret = arg0.getSyncParameter(arg1, arg2 >>> 0);
            return ret;
        },
        __wbg_getUniformBlockIndex_0742ae35f926850a: function(arg0, arg1, arg2, arg3) {
            const ret = arg0.getUniformBlockIndex(arg1, getStringFromWasm0(arg2, arg3));
            return ret;
        },
        __wbg_getUniformLocation_6352e0669c8f5393: function(arg0, arg1, arg2, arg3) {
            const ret = arg0.getUniformLocation(arg1, getStringFromWasm0(arg2, arg3));
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_getUniformLocation_e0d11c86376cdd26: function(arg0, arg1, arg2, arg3) {
            const ret = arg0.getUniformLocation(arg1, getStringFromWasm0(arg2, arg3));
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_get_unchecked_e6325ad374eff861: function(arg0, arg1) {
            const ret = arg0[arg1 >>> 0];
            return ret;
        },
        __wbg_includes_40dae55ee37516e5: function(arg0, arg1, arg2) {
            const ret = arg0.includes(arg1, arg2);
            return ret;
        },
        __wbg_info_ef9e889444913d2f: function(arg0) {
            console.info(arg0);
        },
        __wbg_instanceof_HtmlCanvasElement_89f280683e987b9e: function(arg0) {
            let result;
            try {
                result = arg0 instanceof HTMLCanvasElement;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_instanceof_WebGl2RenderingContext_de6feb460369d6c6: function(arg0) {
            let result;
            try {
                result = arg0 instanceof WebGL2RenderingContext;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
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
        __wbg_invalidateFramebuffer_33206c632642a1bd: function() { return handleError(function (arg0, arg1, arg2) {
            arg0.invalidateFramebuffer(arg1 >>> 0, arg2);
        }, arguments); },
        __wbg_is_2248ff2b575d60c7: function(arg0, arg1) {
            const ret = Object.is(arg0, arg1);
            return ret;
        },
        __wbg_length_b03a0fabb109b1e9: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_linkProgram_99848b73f1ebab5f: function(arg0, arg1) {
            arg0.linkProgram(arg1);
        },
        __wbg_linkProgram_dee7cda98bacb12f: function(arg0, arg1) {
            arg0.linkProgram(arg1);
        },
        __wbg_log_ff86bbb34c295e21: function(arg0) {
            console.log(arg0);
        },
        __wbg_new_37eb45aaf5eeb820: function() {
            const ret = new Array();
            return ret;
        },
        __wbg_new_bb74001155cb8ca8: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_new_cd4348290afae586: function() {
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
                        return wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___js_sys_96b55e80d061fda1___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined___js_sys_96b55e80d061fda1___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined_______true_(a, state0.b, arg0, arg1);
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
        __wbg_of_027eb15371aac932: function(arg0) {
            const ret = Array.of(arg0);
            return ret;
        },
        __wbg_pixelStorei_43dc7945a0d4d49c: function(arg0, arg1, arg2) {
            arg0.pixelStorei(arg1 >>> 0, arg2);
        },
        __wbg_pixelStorei_6dd56b4da047c480: function(arg0, arg1, arg2) {
            arg0.pixelStorei(arg1 >>> 0, arg2);
        },
        __wbg_polygonOffset_41bc1f487e5f53fe: function(arg0, arg1, arg2) {
            arg0.polygonOffset(arg1, arg2);
        },
        __wbg_polygonOffset_acf166e60739dbfa: function(arg0, arg1, arg2) {
            arg0.polygonOffset(arg1, arg2);
        },
        __wbg_push_c9f4893fc209f768: function(arg0, arg1) {
            const ret = arg0.push(arg1);
            return ret;
        },
        __wbg_queryCounterEXT_d43bae4582de7efd: function(arg0, arg1, arg2) {
            arg0.queryCounterEXT(arg1, arg2 >>> 0);
        },
        __wbg_querySelector_72201b7c62dc196b: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.querySelector(getStringFromWasm0(arg1, arg2));
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        }, arguments); },
        __wbg_queueMicrotask_1e8503a8a690f0a3: function(arg0) {
            const ret = arg0.queueMicrotask;
            return ret;
        },
        __wbg_queueMicrotask_4a1a4d8dd332373b: function(arg0) {
            queueMicrotask(arg0);
        },
        __wbg_readBuffer_49d4b278b9838d40: function(arg0, arg1) {
            arg0.readBuffer(arg1 >>> 0);
        },
        __wbg_readPixels_22316d250d820aff: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
            arg0.readPixels(arg1, arg2, arg3, arg4, arg5 >>> 0, arg6 >>> 0, arg7);
        }, arguments); },
        __wbg_readPixels_56a96c4d106afcbc: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
            arg0.readPixels(arg1, arg2, arg3, arg4, arg5 >>> 0, arg6 >>> 0, arg7);
        }, arguments); },
        __wbg_readPixels_7c7b54a733248182: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
            arg0.readPixels(arg1, arg2, arg3, arg4, arg5 >>> 0, arg6 >>> 0, arg7);
        }, arguments); },
        __wbg_renderbufferStorageMultisample_d5b01825cc08514b: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.renderbufferStorageMultisample(arg1 >>> 0, arg2, arg3 >>> 0, arg4, arg5);
        },
        __wbg_renderbufferStorage_0d080ee86520d3bd: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.renderbufferStorage(arg1 >>> 0, arg2 >>> 0, arg3, arg4);
        },
        __wbg_renderbufferStorage_ebe429f577dae949: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.renderbufferStorage(arg1 >>> 0, arg2 >>> 0, arg3, arg4);
        },
        __wbg_resolve_dbf78ab4942478b0: function(arg0) {
            const ret = Promise.resolve(arg0);
            return ret;
        },
        __wbg_samplerParameterf_1fb6c6796e22f10f: function(arg0, arg1, arg2, arg3) {
            arg0.samplerParameterf(arg1, arg2 >>> 0, arg3);
        },
        __wbg_samplerParameteri_defcb3b230e696e7: function(arg0, arg1, arg2, arg3) {
            arg0.samplerParameteri(arg1, arg2 >>> 0, arg3);
        },
        __wbg_scissor_17956d9d23dfe025: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.scissor(arg1, arg2, arg3, arg4);
        },
        __wbg_scissor_bb7201f050f220ac: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.scissor(arg1, arg2, arg3, arg4);
        },
        __wbg_set_2793479888329cb6: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = Reflect.set(arg0, arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_set_height_ae0610d318c3428c: function(arg0, arg1) {
            arg0.height = arg1 >>> 0;
        },
        __wbg_set_height_ae24c2f7d580ae0a: function(arg0, arg1) {
            arg0.height = arg1 >>> 0;
        },
        __wbg_set_width_5f89a551b5472887: function(arg0, arg1) {
            arg0.width = arg1 >>> 0;
        },
        __wbg_set_width_eb3001e1dcabb909: function(arg0, arg1) {
            arg0.width = arg1 >>> 0;
        },
        __wbg_shaderSource_519d0f56b613b2f9: function(arg0, arg1, arg2, arg3) {
            arg0.shaderSource(arg1, getStringFromWasm0(arg2, arg3));
        },
        __wbg_shaderSource_c4c06a3cbc2e7bf3: function(arg0, arg1, arg2, arg3) {
            arg0.shaderSource(arg1, getStringFromWasm0(arg2, arg3));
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
        __wbg_stencilFuncSeparate_bd578fbb298ad0e6: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.stencilFuncSeparate(arg1 >>> 0, arg2 >>> 0, arg3, arg4 >>> 0);
        },
        __wbg_stencilFuncSeparate_c4e19ab2f6a233b9: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.stencilFuncSeparate(arg1 >>> 0, arg2 >>> 0, arg3, arg4 >>> 0);
        },
        __wbg_stencilMaskSeparate_41c3f5591b508051: function(arg0, arg1, arg2) {
            arg0.stencilMaskSeparate(arg1 >>> 0, arg2 >>> 0);
        },
        __wbg_stencilMaskSeparate_b009d9ab29dc5926: function(arg0, arg1, arg2) {
            arg0.stencilMaskSeparate(arg1 >>> 0, arg2 >>> 0);
        },
        __wbg_stencilMask_1fe24adb96500c11: function(arg0, arg1) {
            arg0.stencilMask(arg1 >>> 0);
        },
        __wbg_stencilMask_6d5dbf91337de94e: function(arg0, arg1) {
            arg0.stencilMask(arg1 >>> 0);
        },
        __wbg_stencilOpSeparate_9a2068a0767d6507: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.stencilOpSeparate(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4 >>> 0);
        },
        __wbg_stencilOpSeparate_f4319497016868f8: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.stencilOpSeparate(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4 >>> 0);
        },
        __wbg_texImage2D_20b5002326193fe6: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texImage2D_5048d2cd8540da16: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texImage2D_84bdef619a1ea935: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texImage3D_5b7fe3781e1db22a: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
            arg0.texImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8 >>> 0, arg9 >>> 0, arg10);
        }, arguments); },
        __wbg_texImage3D_abf2fdb0f8c4c1b6: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
            arg0.texImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8 >>> 0, arg9 >>> 0, arg10);
        }, arguments); },
        __wbg_texParameteri_0afc5d515132fed2: function(arg0, arg1, arg2, arg3) {
            arg0.texParameteri(arg1 >>> 0, arg2 >>> 0, arg3);
        },
        __wbg_texParameteri_e24e4fdc17153838: function(arg0, arg1, arg2, arg3) {
            arg0.texParameteri(arg1 >>> 0, arg2 >>> 0, arg3);
        },
        __wbg_texStorage2D_e0ebb5940fa1fc5e: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.texStorage2D(arg1 >>> 0, arg2, arg3 >>> 0, arg4, arg5);
        },
        __wbg_texStorage3D_a82e5be79cb278dc: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
            arg0.texStorage3D(arg1 >>> 0, arg2, arg3 >>> 0, arg4, arg5, arg6);
        },
        __wbg_texSubImage2D_0fed1a7412bc7a63: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texSubImage2D_1434c994889108aa: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texSubImage2D_4343af4633b8b8f8: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texSubImage2D_4aef07460a86c81e: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texSubImage2D_9905d49064d2610f: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texSubImage2D_9c7e2d1250b1f95f: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texSubImage2D_a26a8700e734449a: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texSubImage2D_a271f112c3b60b18: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texSubImage2D_baff05c8a8de2e17: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
            arg0.texSubImage2D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7 >>> 0, arg8 >>> 0, arg9);
        }, arguments); },
        __wbg_texSubImage3D_00e908f23d33228d: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
            arg0.texSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10 >>> 0, arg11);
        }, arguments); },
        __wbg_texSubImage3D_286489de7bf7239a: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
            arg0.texSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10 >>> 0, arg11);
        }, arguments); },
        __wbg_texSubImage3D_32223c3dd7dcdd78: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
            arg0.texSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10 >>> 0, arg11);
        }, arguments); },
        __wbg_texSubImage3D_5e8b27dc040faf8d: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
            arg0.texSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10 >>> 0, arg11);
        }, arguments); },
        __wbg_texSubImage3D_b1b631c3011a209e: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
            arg0.texSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10 >>> 0, arg11);
        }, arguments); },
        __wbg_texSubImage3D_d31d1af485dd1a9f: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
            arg0.texSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10 >>> 0, arg11);
        }, arguments); },
        __wbg_texSubImage3D_e8f20815b70bc7cb: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
            arg0.texSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10 >>> 0, arg11);
        }, arguments); },
        __wbg_texSubImage3D_ed8982daddcccd1e: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
            arg0.texSubImage3D(arg1 >>> 0, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 >>> 0, arg10 >>> 0, arg11);
        }, arguments); },
        __wbg_then_e3f7f2d365708be8: function(arg0, arg1) {
            const ret = arg0.then(arg1);
            return ret;
        },
        __wbg_uniform1f_0b36dc15cb2b4991: function(arg0, arg1, arg2) {
            arg0.uniform1f(arg1, arg2);
        },
        __wbg_uniform1f_fe417acc7c7a1dc5: function(arg0, arg1, arg2) {
            arg0.uniform1f(arg1, arg2);
        },
        __wbg_uniform1i_385ebc488d4d763f: function(arg0, arg1, arg2) {
            arg0.uniform1i(arg1, arg2);
        },
        __wbg_uniform1i_778a02a48ecdceed: function(arg0, arg1, arg2) {
            arg0.uniform1i(arg1, arg2);
        },
        __wbg_uniform1ui_79071fccd0396b88: function(arg0, arg1, arg2) {
            arg0.uniform1ui(arg1, arg2 >>> 0);
        },
        __wbg_uniform2fv_486658e6bcddfbaf: function(arg0, arg1, arg2, arg3) {
            arg0.uniform2fv(arg1, getArrayF32FromWasm0(arg2, arg3));
        },
        __wbg_uniform2fv_71fe605c72879b61: function(arg0, arg1, arg2, arg3) {
            arg0.uniform2fv(arg1, getArrayF32FromWasm0(arg2, arg3));
        },
        __wbg_uniform2iv_80c1acefe7258756: function(arg0, arg1, arg2, arg3) {
            arg0.uniform2iv(arg1, getArrayI32FromWasm0(arg2, arg3));
        },
        __wbg_uniform2iv_d6efe574c69f5aed: function(arg0, arg1, arg2, arg3) {
            arg0.uniform2iv(arg1, getArrayI32FromWasm0(arg2, arg3));
        },
        __wbg_uniform2uiv_f9619772d6706c37: function(arg0, arg1, arg2, arg3) {
            arg0.uniform2uiv(arg1, getArrayU32FromWasm0(arg2, arg3));
        },
        __wbg_uniform3fv_431207a9407b7d29: function(arg0, arg1, arg2, arg3) {
            arg0.uniform3fv(arg1, getArrayF32FromWasm0(arg2, arg3));
        },
        __wbg_uniform3fv_58fa948c65cb5f6c: function(arg0, arg1, arg2, arg3) {
            arg0.uniform3fv(arg1, getArrayF32FromWasm0(arg2, arg3));
        },
        __wbg_uniform3iv_11889262cf74698c: function(arg0, arg1, arg2, arg3) {
            arg0.uniform3iv(arg1, getArrayI32FromWasm0(arg2, arg3));
        },
        __wbg_uniform3iv_e9d02a45a4149457: function(arg0, arg1, arg2, arg3) {
            arg0.uniform3iv(arg1, getArrayI32FromWasm0(arg2, arg3));
        },
        __wbg_uniform3uiv_b71a1165273e4af4: function(arg0, arg1, arg2, arg3) {
            arg0.uniform3uiv(arg1, getArrayU32FromWasm0(arg2, arg3));
        },
        __wbg_uniform4f_14a3638afe93aa8f: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.uniform4f(arg1, arg2, arg3, arg4, arg5);
        },
        __wbg_uniform4f_5c31fb6dab645ad8: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.uniform4f(arg1, arg2, arg3, arg4, arg5);
        },
        __wbg_uniform4fv_a1415c11925ac651: function(arg0, arg1, arg2, arg3) {
            arg0.uniform4fv(arg1, getArrayF32FromWasm0(arg2, arg3));
        },
        __wbg_uniform4fv_d3afea28181f5342: function(arg0, arg1, arg2, arg3) {
            arg0.uniform4fv(arg1, getArrayF32FromWasm0(arg2, arg3));
        },
        __wbg_uniform4iv_c9e8520342091b0a: function(arg0, arg1, arg2, arg3) {
            arg0.uniform4iv(arg1, getArrayI32FromWasm0(arg2, arg3));
        },
        __wbg_uniform4iv_fa18eabf499f4df7: function(arg0, arg1, arg2, arg3) {
            arg0.uniform4iv(arg1, getArrayI32FromWasm0(arg2, arg3));
        },
        __wbg_uniform4uiv_7a5b848aa1084b38: function(arg0, arg1, arg2, arg3) {
            arg0.uniform4uiv(arg1, getArrayU32FromWasm0(arg2, arg3));
        },
        __wbg_uniformBlockBinding_61c5a97721e0f36b: function(arg0, arg1, arg2, arg3) {
            arg0.uniformBlockBinding(arg1, arg2 >>> 0, arg3 >>> 0);
        },
        __wbg_uniformMatrix2fv_0a42d3c91d7cb169: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix2fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix2fv_8b3774cc1f2dd2af: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix2fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix2x3fv_f9e50997fac55ae7: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix2x3fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix2x4fv_080d208b4f9c72be: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix2x4fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix3fv_15b2b1f5505b8506: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix3fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix3fv_df1958f8b617c8d6: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix3fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix3x2fv_6730abc8ef13d7d3: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix3x2fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix3x4fv_3eb72e0d85856655: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix3x4fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix4fv_cd0ba72d1d780759: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix4fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix4fv_edd2b51dbb1caffd: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix4fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix4x2fv_b0c23910facd8e86: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix4x2fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_uniformMatrix4x3fv_b6f9b241f392f245: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.uniformMatrix4x3fv(arg1, arg2 !== 0, getArrayF32FromWasm0(arg3, arg4));
        },
        __wbg_useProgram_d9c24a7d8632c4c1: function(arg0, arg1) {
            arg0.useProgram(arg1);
        },
        __wbg_useProgram_f6341ea2eeea1e5a: function(arg0, arg1) {
            arg0.useProgram(arg1);
        },
        __wbg_vertexAttribDivisorANGLE_5bec9a774ccd1cf8: function(arg0, arg1, arg2) {
            arg0.vertexAttribDivisorANGLE(arg1 >>> 0, arg2 >>> 0);
        },
        __wbg_vertexAttribDivisor_5b64fc697c0496e1: function(arg0, arg1, arg2) {
            arg0.vertexAttribDivisor(arg1 >>> 0, arg2 >>> 0);
        },
        __wbg_vertexAttribIPointer_a6240b64263fb63b: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            arg0.vertexAttribIPointer(arg1 >>> 0, arg2, arg3 >>> 0, arg4, arg5);
        },
        __wbg_vertexAttribPointer_39b706eb26c50057: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
            arg0.vertexAttribPointer(arg1 >>> 0, arg2, arg3 >>> 0, arg4 !== 0, arg5, arg6);
        },
        __wbg_vertexAttribPointer_9e0e4517b8d274bd: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
            arg0.vertexAttribPointer(arg1 >>> 0, arg2, arg3 >>> 0, arg4 !== 0, arg5, arg6);
        },
        __wbg_viewport_aaac6dd8cff1831a: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.viewport(arg1, arg2, arg3, arg4);
        },
        __wbg_viewport_cdae9e8b2f33343d: function(arg0, arg1, arg2, arg3, arg4) {
            arg0.viewport(arg1, arg2, arg3, arg4);
        },
        __wbg_warn_228ff2257384d295: function(arg0) {
            console.warn(arg0);
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [Externref], shim_idx: 93, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___JsValue__core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true_);
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0) {
            // Cast intrinsic for `F64 -> Externref`.
            const ret = arg0;
            return ret;
        },
        __wbindgen_generic_0000000000000003: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(F32)) -> NamedExternref("Float32Array")`.
            const ret = getArrayF32FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000004: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(I16)) -> NamedExternref("Int16Array")`.
            const ret = getArrayI16FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000005: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(I32)) -> NamedExternref("Int32Array")`.
            const ret = getArrayI32FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000006: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(I8)) -> NamedExternref("Int8Array")`.
            const ret = getArrayI8FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000007: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(U16)) -> NamedExternref("Uint16Array")`.
            const ret = getArrayU16FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000008: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(U32)) -> NamedExternref("Uint32Array")`.
            const ret = getArrayU32FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000009: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(U8)) -> NamedExternref("Uint8Array")`.
            const ret = getArrayU8FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_000000000000000a: function(arg0, arg1) {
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
        "./engine_webgl_bg.js": import0,
    };
}

function wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___JsValue__core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true_(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___wasm_bindgen_bc59b9d37aae4277___JsValue__core_6a51abefd5362b2___result__Result_____wasm_bindgen_bc59b9d37aae4277___JsError___true_(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___js_sys_96b55e80d061fda1___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined___js_sys_96b55e80d061fda1___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined_______true_(arg0, arg1, arg2, arg3) {
    wasm.wasm_bindgen_bc59b9d37aae4277___convert__closures_____invoke___js_sys_96b55e80d061fda1___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined___js_sys_96b55e80d061fda1___Function_fn_wasm_bindgen_bc59b9d37aae4277___JsValue_____wasm_bindgen_bc59b9d37aae4277___sys__Undefined_______true_(arg0, arg1, arg2, arg3);
}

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

function getArrayI16FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getInt16ArrayMemory0().subarray(ptr / 2, ptr / 2 + len);
}

function getArrayI32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getInt32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayI8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getInt8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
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

function getArrayU16FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint16ArrayMemory0().subarray(ptr / 2, ptr / 2 + len);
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

let cachedInt16ArrayMemory0 = null;
function getInt16ArrayMemory0() {
    if (cachedInt16ArrayMemory0 === null || cachedInt16ArrayMemory0.byteLength === 0) {
        cachedInt16ArrayMemory0 = new Int16Array(wasm.memory.buffer);
    }
    return cachedInt16ArrayMemory0;
}

let cachedInt32ArrayMemory0 = null;
function getInt32ArrayMemory0() {
    if (cachedInt32ArrayMemory0 === null || cachedInt32ArrayMemory0.byteLength === 0) {
        cachedInt32ArrayMemory0 = new Int32Array(wasm.memory.buffer);
    }
    return cachedInt32ArrayMemory0;
}

let cachedInt8ArrayMemory0 = null;
function getInt8ArrayMemory0() {
    if (cachedInt8ArrayMemory0 === null || cachedInt8ArrayMemory0.byteLength === 0) {
        cachedInt8ArrayMemory0 = new Int8Array(wasm.memory.buffer);
    }
    return cachedInt8ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint16ArrayMemory0 = null;
function getUint16ArrayMemory0() {
    if (cachedUint16ArrayMemory0 === null || cachedUint16ArrayMemory0.byteLength === 0) {
        cachedUint16ArrayMemory0 = new Uint16Array(wasm.memory.buffer);
    }
    return cachedUint16ArrayMemory0;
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
    cachedInt16ArrayMemory0 = null;
    cachedInt32ArrayMemory0 = null;
    cachedInt8ArrayMemory0 = null;
    cachedUint16ArrayMemory0 = null;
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
        module_or_path = new URL('/assets/engine_webgl_bg-bAzs7FqX.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
