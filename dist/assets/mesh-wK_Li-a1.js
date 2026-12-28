var e=`struct DrawInfo_std140_0\r
{\r
    @align(16) ids_0 : vec4<u32>,\r
};\r
\r
@binding(0) @group(2) var<uniform> draw_0 : DrawInfo_std140_0;\r
struct Instance_std430_0\r
{\r
    @align(16) rows_0 : array<vec4<f32>, i32(3)>,\r
    @align(16) ids_1 : vec4<u32>,\r
};\r
\r
@binding(2) @group(0) var<storage, read> instances_0 : array<Instance_std430_0>;\r
\r
@binding(1) @group(0) var<storage, read> vertexWords_0 : array<u32>;\r
\r
struct FrameConstants_std140_0\r
{\r
    @align(16) viewProjection_0 : array<vec4<f32>, i32(4)>,\r
    @align(16) view_0 : array<vec4<f32>, i32(4)>,\r
    @align(16) eye_0 : vec4<f32>,\r
    @align(16) background_0 : vec4<f32>,\r
    @align(16) camera_0 : array<vec4<f32>, i32(3)>,\r
    @align(16) clusterDepth_0 : vec4<f32>,\r
    @align(16) projection_0 : vec4<f32>,\r
    @align(16) counts_0 : vec4<u32>,\r
    @align(16) shadow_0 : vec4<u32>,\r
    @align(16) cascadeSplits_0 : vec4<f32>,\r
    @align(16) sh_0 : array<vec4<f32>, i32(9)>,\r
    @align(16) grid_0 : vec4<f32>,\r
    @align(16) fog_0 : vec4<f32>,\r
    @align(16) ambient_0 : vec4<f32>,\r
    @align(16) fogEye_0 : vec4<f32>,\r
    @align(16) sky_0 : vec4<f32>,\r
};\r
\r
@binding(0) @group(0) var<uniform> frame_0 : FrameConstants_std140_0;\r
struct SkinTarget_std430_0\r
{\r
    @align(4) source_0 : u32,\r
    @align(4) matrix_0 : u32,\r
    @align(4) joints_0 : u32,\r
    @align(4) weight0_0 : f32,\r
    @align(4) weight1_0 : f32,\r
    @align(4) weight2_0 : f32,\r
};\r
\r
@binding(13) @group(0) var<storage, read> skinTargets_0 : array<SkinTarget_std430_0>;\r
\r
@binding(12) @group(0) var<storage, read_write> skinnedWords_0 : array<u32>;\r
\r
struct Material_std140_0\r
{\r
    @align(16) baseColor_0 : vec4<f32>,\r
    @align(16) emissive_0 : vec4<f32>,\r
    @align(16) metallicRoughness_0 : vec4<f32>,\r
    @align(16) uvTransform_0 : vec4<f32>,\r
    @align(16) textures_0 : vec4<u32>,\r
    @align(16) extra_0 : vec4<u32>,\r
};\r
\r
@binding(0) @group(1) var<uniform> material_0 : Material_std140_0;\r
@binding(1) @group(1) var baseColorTexture_0 : texture_2d<f32>;\r
\r
@binding(3) @group(0) var linearRepeat_0 : sampler;\r
\r
@binding(2) @group(1) var metallicRoughnessTexture_0 : texture_2d<f32>;\r
\r
@binding(3) @group(1) var normalTexture_0 : texture_2d<f32>;\r
\r
@binding(4) @group(1) var occlusionTexture_0 : texture_2d<f32>;\r
\r
@binding(5) @group(1) var emissiveTexture_0 : texture_2d<f32>;\r
\r
struct DecalPlace_std140_0\r
{\r
    @align(16) rows_1 : array<vec4<f32>, i32(3)>,\r
    @align(16) up_0 : vec4<f32>,\r
};\r
\r
@binding(0) @group(3) var<uniform> decal_0 : DecalPlace_std140_0;\r
@binding(10) @group(0) var linearClamp_0 : sampler;\r
\r
@binding(1) @group(2) var<uniform> shadow_1 : DrawInfo_std140_0;\r
struct ShadowView_std430_0\r
{\r
    @align(16) viewProjection_1 : array<vec4<f32>, i32(4)>,\r
    @align(16) tile_0 : vec4<f32>,\r
    @align(16) params_0 : vec4<f32>,\r
};\r
\r
@binding(6) @group(0) var<storage, read> shadows_0 : array<ShadowView_std430_0>;\r
\r
struct GpuLight_std430_0\r
{\r
    @align(16) positionRange_0 : vec4<f32>,\r
    @align(16) directionType_0 : vec4<f32>,\r
    @align(16) color_0 : vec4<f32>,\r
    @align(16) spot_0 : vec4<f32>,\r
};\r
\r
@binding(4) @group(0) var<storage, read> lights_0 : array<GpuLight_std430_0>;\r
\r
@binding(11) @group(0) var<storage, read_write> clusterOutput_0 : array<u32>;\r
\r
@binding(5) @group(0) var<storage, read> clusters_0 : array<u32>;\r
\r
@binding(7) @group(0) var shadowAtlas_0 : texture_2d<f32>;\r
\r
@binding(8) @group(0) var environmentCube_0 : texture_cube<f32>;\r
\r
@binding(9) @group(0) var dfgTable_0 : texture_2d<f32>;\r
\r
@binding(14) @group(0) var<storage, read> jointRows_0 : array<vec4<f32>>;\r
\r
fn WebResources_environment_0( direction_0 : vec3<f32>,  lod_0 : f32) -> vec3<f32>\r
{\r
    return (textureSampleLevel((environmentCube_0), (linearClamp_0), (direction_0), (lod_0))).xyz;\r
}\r
\r
fn prefilteredRadiance_0( direction_1 : vec3<f32>,  lod_1 : f32) -> vec3<f32>\r
{\r
    var _S1 : f32 = floor(lod_1);\r
    return mix(WebResources_environment_0(direction_1, _S1), WebResources_environment_0(direction_1, _S1 + 1.0f), vec3<f32>((lod_1 - _S1)));\r
}\r
\r
struct ShadowView_0\r
{\r
     viewProjection_1 : array<vec4<f32>, i32(4)>,\r
     tile_0 : vec4<f32>,\r
     params_0 : vec4<f32>,\r
};\r
\r
fn transformPoint_0( m_0 : array<vec4<f32>, i32(4)>,  p_0 : vec3<f32>) -> vec4<f32>\r
{\r
    return m_0[i32(0)] * vec4<f32>(p_0.x) + m_0[i32(1)] * vec4<f32>(p_0.y) + m_0[i32(2)] * vec4<f32>(p_0.z) + m_0[i32(3)];\r
}\r
\r
fn WebResources_shadowDepth_0( texel_0 : vec2<i32>) -> f32\r
{\r
    var _S2 : vec3<i32> = vec3<i32>(texel_0, i32(0));\r
    return (textureLoad((shadowAtlas_0), ((_S2)).xy, ((_S2)).z)).x;\r
}\r
\r
fn sampleShadow_0( s_0 : ShadowView_0,  world_0 : vec3<f32>,  normal_0 : vec3<f32>,  distance_0 : f32) -> f32\r
{\r
    var _S3 : bool = ((s_0.params_0.z) > 0.5f);\r
    var lit_0 : f32;\r
    if(_S3)\r
    {\r
        lit_0 = s_0.params_0.x * distance_0;\r
    }\r
    else\r
    {\r
        lit_0 = s_0.params_0.x;\r
    }\r
    var _S4 : vec4<f32> = transformPoint_0(s_0.viewProjection_1, world_0 + normal_0 * vec3<f32>((lit_0 * 1.5f)));\r
    var _S5 : f32 = _S4.w;\r
    if((_S5 <= 0.0f))\r
    {\r
        return 1.0f;\r
    }\r
    var _S6 : vec3<f32> = _S4.xyz / vec3<f32>(_S5);\r
    var _S7 : bool;\r
    if((any((((abs(_S6.xy)) > vec2<f32>(1.0f))))))\r
    {\r
        _S7 = true;\r
    }\r
    else\r
    {\r
        _S7 = ((_S6.z) < 0.0f);\r
    }\r
    if(_S7)\r
    {\r
        _S7 = true;\r
    }\r
    else\r
    {\r
        _S7 = ((_S6.z) > 1.0f);\r
    }\r
    if(_S7)\r
    {\r
        return 1.0f;\r
    }\r
    var _S8 : vec2<f32> = s_0.tile_0.xy;\r
    var _S9 : f32 = s_0.tile_0.z;\r
    var _S10 : vec2<f32> = _S8 + vec2<f32>(_S6.x * 0.5f + 0.5f, 0.5f - _S6.y * 0.5f) * vec2<f32>(_S9) - vec2<f32>(0.5f);\r
    var _S11 : vec2<f32> = floor(_S10);\r
    var _S12 : vec2<f32> = _S10 - _S11;\r
    var _S13 : vec2<i32> = vec2<i32>(_S8);\r
    var _S14 : vec2<i32> = _S13 + vec2<i32>(i32(_S9)) - vec2<i32>(i32(1));\r
    var _S15 : f32 = _S12.x;\r
    var _S16 : vec4<f32> = vec4<f32>(1.0f - _S15, 1.0f, 1.0f, _S15);\r
    var _S17 : f32 = _S12.y;\r
    var _S18 : vec4<f32> = vec4<f32>(1.0f - _S17, 1.0f, 1.0f, _S17);\r
    var j_0 : i32 = i32(0);\r
    lit_0 = 0.0f;\r
    loop\r
    {\r
        if((j_0 < i32(4)))\r
        {\r
        }\r
        else\r
        {\r
            break;\r
        }\r
        var i_0 : i32 = i32(0);\r
        loop\r
        {\r
            if((i_0 < i32(4)))\r
            {\r
            }\r
            else\r
            {\r
                break;\r
            }\r
            var _S19 : f32 = WebResources_shadowDepth_0(clamp(vec2<i32>(_S11) + vec2<i32>(i_0 - i32(1), j_0 - i32(1)), _S13, _S14));\r
            if(_S3)\r
            {\r
                _S7 = (_S19 <= (_S6.z * (1.0f + s_0.params_0.y)));\r
            }\r
            else\r
            {\r
                _S7 = (_S19 <= (_S6.z + s_0.params_0.y));\r
            }\r
            var _S20 : f32;\r
            if(_S7)\r
            {\r
                _S20 = _S16[i_0] * _S18[j_0];\r
            }\r
            else\r
            {\r
                _S20 = 0.0f;\r
            }\r
            var lit_1 : f32 = lit_0 + _S20;\r
            i_0 = i_0 + i32(1);\r
            lit_0 = lit_1;\r
        }\r
        j_0 = j_0 + i32(1);\r
    }\r
    return lit_0 / 9.0f;\r
}\r
\r
struct SkinnedVertex_0\r
{\r
     position_0 : vec3<f32>,\r
     normal_1 : u32,\r
     tangent_0 : u32,\r
};\r
\r
fn skinWeights_0( stored_0 : vec3<f32>) -> vec4<f32>\r
{\r
    return vec4<f32>(stored_0, 1.0f - stored_0.x - stored_0.y - stored_0.z);\r
}\r
\r
fn JointRows_row_0( index_0 : u32) -> vec4<f32>\r
{\r
    return jointRows_0[index_0];\r
}\r
\r
fn decodeOctahedral_0( packed_0 : u32) -> vec3<f32>\r
{\r
    var _S21 : f32 = f32((i32((packed_0 << (u32(16)))) >> (u32(16)))) / 32767.0f;\r
    var _S22 : f32 = f32((i32(packed_0) >> (u32(16)))) / 32767.0f;\r
    var _S23 : f32 = 1.0f - abs(_S21) - abs(_S22);\r
    var n_0 : vec3<f32> = vec3<f32>(_S21, _S22, _S23);\r
    var _S24 : f32 = saturate(- _S23);\r
    var _S25 : f32;\r
    if((_S21 >= 0.0f))\r
    {\r
        _S25 = - _S24;\r
    }\r
    else\r
    {\r
        _S25 = _S24;\r
    }\r
    n_0[i32(0)] = n_0[i32(0)] + _S25;\r
    if(((n_0.y) >= 0.0f))\r
    {\r
        _S25 = - _S24;\r
    }\r
    else\r
    {\r
        _S25 = _S24;\r
    }\r
    n_0[i32(1)] = n_0[i32(1)] + _S25;\r
    return normalize(n_0);\r
}\r
\r
fn encodeOctahedral_0( n_1 : vec3<f32>) -> u32\r
{\r
    var _S26 : vec3<f32> = n_1 / vec3<f32>((abs(n_1.x) + abs(n_1.y) + abs(n_1.z)));\r
    var _S27 : vec2<f32> = _S26.xy;\r
    var e_0 : vec2<f32>;\r
    if(((_S26.z) < 0.0f))\r
    {\r
        var _S28 : vec2<f32> = vec2<f32>(1.0f) - abs(_S26.yx);\r
        var _S29 : f32;\r
        if(((_S26.x) >= 0.0f))\r
        {\r
            _S29 = 1.0f;\r
        }\r
        else\r
        {\r
            _S29 = -1.0f;\r
        }\r
        var _S30 : f32;\r
        if(((_S26.y) >= 0.0f))\r
        {\r
            _S30 = 1.0f;\r
        }\r
        else\r
        {\r
            _S30 = -1.0f;\r
        }\r
        e_0 = _S28 * vec2<f32>(_S29, _S30);\r
    }\r
    else\r
    {\r
        e_0 = _S27;\r
    }\r
    var _S31 : vec2<i32> = vec2<i32>(round(e_0 * vec2<f32>(32767.0f)));\r
    return (((u32(_S31.x) & (u32(65535)))) | (((((u32(_S31.y) & (u32(65535)))) << (u32(16))))));\r
}\r
\r
fn skinVertex_0( position_1 : vec3<f32>,  normal_2 : u32,  tangent_1 : u32,  row0_0 : vec4<f32>,  row1_0 : vec4<f32>,  row2_0 : vec4<f32>) -> SkinnedVertex_0\r
{\r
    var _S32 : vec4<f32> = vec4<f32>(position_1, 1.0f);\r
    var _S33 : vec3<f32> = decodeOctahedral_0(normal_2);\r
    var _S34 : vec3<f32> = decodeOctahedral_0(tangent_1);\r
    var result_0 : SkinnedVertex_0;\r
    result_0.position_0 = vec3<f32>(dot(row0_0, _S32), dot(row1_0, _S32), dot(row2_0, _S32));\r
    var _S35 : vec3<f32> = row0_0.xyz;\r
    var _S36 : vec3<f32> = row1_0.xyz;\r
    var _S37 : vec3<f32> = row2_0.xyz;\r
    result_0.normal_1 = encodeOctahedral_0(normalize(vec3<f32>(dot(_S35, _S33), dot(_S36, _S33), dot(_S37, _S33))));\r
    result_0.tangent_0 = ((((encodeOctahedral_0(normalize(vec3<f32>(dot(_S35, _S34), dot(_S36, _S34), dot(_S37, _S34))))) & (u32(4294967294)))) | (((tangent_1 & (u32(1))))));\r
    return result_0;\r
}\r
\r
fn skinTarget_0( target_0 : ptr<function, SkinTarget_std430_0>,  position_2 : vec3<f32>,  normal_3 : u32,  tangent_2 : u32) -> SkinnedVertex_0\r
{\r
    var _S38 : vec4<f32> = skinWeights_0(vec3<f32>((*target_0).weight0_0, (*target_0).weight1_0, (*target_0).weight2_0));\r
    var _S39 : vec4<f32> = vec4<f32>(0.0f);\r
    var k_0 : u32 = u32(0);\r
    var row0_1 : vec4<f32> = _S39;\r
    var row1_1 : vec4<f32> = _S39;\r
    var row2_1 : vec4<f32> = _S39;\r
    loop\r
    {\r
        if((k_0 < u32(4)))\r
        {\r
        }\r
        else\r
        {\r
            break;\r
        }\r
        var _S40 : u32 = ((*target_0).matrix_0 + ((((((*target_0).joints_0) >> ((u32(8) * k_0)))) & (u32(255))))) * u32(3);\r
        var _S41 : vec4<f32> = vec4<f32>(_S38[k_0]);\r
        var row0_2 : vec4<f32> = row0_1 + JointRows_row_0(_S40) * _S41;\r
        var row1_2 : vec4<f32> = row1_1 + JointRows_row_0(_S40 + u32(1)) * _S41;\r
        var row2_2 : vec4<f32> = row2_1 + JointRows_row_0(_S40 + u32(2)) * _S41;\r
        k_0 = k_0 + u32(1);\r
        row0_1 = row0_2;\r
        row1_1 = row1_2;\r
        row2_1 = row2_2;\r
    }\r
    return skinVertex_0(position_2, normal_3, tangent_2, row0_1, row1_1, row2_1);\r
}\r
\r
fn vertexPosition_0( vertexId_0 : u32) -> vec3<f32>\r
{\r
    var _S42 : u32 = vertexId_0 * u32(7);\r
    return (bitcast<vec3<f32>>((vec3<u32>(vertexWords_0[_S42], vertexWords_0[_S42 + u32(1)], vertexWords_0[_S42 + u32(2)]))));\r
}\r
\r
struct MeshVaryings_0\r
{\r
    @builtin(position) position_3 : vec4<f32>,\r
    @location(0) world_1 : vec3<f32>,\r
    @location(1) normal_4 : vec3<f32>,\r
    @location(2) tangent_3 : vec4<f32>,\r
    @location(3) uv_0 : vec2<f32>,\r
};\r
\r
fn layerHidden_0( _S43 : u32) -> bool\r
{\r
    var _S44 : u32;\r
    if(_S43 == u32(0))\r
    {\r
        _S44 = u32(1);\r
    }\r
    else\r
    {\r
        _S44 = _S43;\r
    }\r
    return ((_S44 & (u32(frame_0.sky_0.w)))) == u32(0);\r
}\r
\r
fn transformVertex_0( _S45 : u32,  _S46 : vec3<f32>,  _S47 : u32,  _S48 : u32,  _S49 : vec2<f32>) -> MeshVaryings_0\r
{\r
    var _S50 : vec4<f32> = vec4<f32>(_S46, 1.0f);\r
    var _S51 : vec3<f32> = instances_0[_S45].rows_0[i32(0)].xyz;\r
    var _S52 : vec3<f32> = instances_0[_S45].rows_0[i32(1)].xyz;\r
    var _S53 : vec3<f32> = instances_0[_S45].rows_0[i32(2)].xyz;\r
    var _S54 : vec3<f32> = vec3<f32>(_S51.x, _S52.x, _S53.x);\r
    var _S55 : vec3<f32> = vec3<f32>(_S51.y, _S52.y, _S53.y);\r
    var _S56 : vec3<f32> = vec3<f32>(_S51.z, _S52.z, _S53.z);\r
    var _S57 : vec3<f32> = cross(_S55, _S56);\r
    var _S58 : f32 = dot(_S54, _S57);\r
    var _S59 : vec3<f32> = decodeOctahedral_0(_S47);\r
    var _S60 : vec3<f32> = decodeOctahedral_0(_S48);\r
    var _S61 : vec3<f32> = _S57 * vec3<f32>(_S59.x) + cross(_S56, _S54) * vec3<f32>(_S59.y) + cross(_S54, _S55) * vec3<f32>(_S59.z);\r
    var result_1 : MeshVaryings_0;\r
    result_1.world_1 = vec3<f32>(dot(instances_0[_S45].rows_0[i32(0)], _S50), dot(instances_0[_S45].rows_0[i32(1)], _S50), dot(instances_0[_S45].rows_0[i32(2)], _S50));\r
    var _S62 : f32;\r
    if((_S58 < 0.0f))\r
    {\r
        _S62 = -1.0f;\r
    }\r
    else\r
    {\r
        _S62 = 1.0f;\r
    }\r
    result_1.normal_4 = _S61 * vec3<f32>(_S62);\r
    var _S63 : vec3<f32> = _S54 * vec3<f32>(_S60.x) + _S55 * vec3<f32>(_S60.y) + _S56 * vec3<f32>(_S60.z);\r
    if(((_S48 & (u32(1)))) != u32(0))\r
    {\r
        _S62 = -1.0f;\r
    }\r
    else\r
    {\r
        _S62 = 1.0f;\r
    }\r
    result_1.tangent_3 = vec4<f32>(_S63, _S62);\r
    result_1.uv_0 = _S49;\r
    result_1.position_3 = frame_0.viewProjection_0[i32(0)] * vec4<f32>(result_1.world_1.x) + frame_0.viewProjection_0[i32(1)] * vec4<f32>(result_1.world_1.y) + frame_0.viewProjection_0[i32(2)] * vec4<f32>(result_1.world_1.z) + frame_0.viewProjection_0[i32(3)];\r
    if(layerHidden_0(instances_0[_S45].ids_1.z))\r
    {\r
        result_1.position_3 = vec4<f32>(2.0f, 2.0f, 2.0f, 1.0f);\r
    }\r
    return result_1;\r
}\r
\r
@vertex\r
fn meshVertex(@builtin(vertex_index) vertexId_1 : u32) -> MeshVaryings_0\r
{\r
    var _S64 : u32 = vertexId_1 + instances_0[draw_0.ids_0.x].ids_1.x;\r
    var _S65 : u32 = _S64 * u32(7);\r
    return transformVertex_0(draw_0.ids_0.x, vertexPosition_0(_S64), vertexWords_0[_S65 + u32(3)], vertexWords_0[_S65 + u32(4)], (bitcast<vec2<f32>>((vec2<u32>(vertexWords_0[_S65 + u32(5)], vertexWords_0[_S65 + u32(6)])))));\r
}\r
\r
@compute\r
@workgroup_size(64, 1, 1)\r
fn skinVertices(@builtin(global_invocation_id) id_0 : vec3<u32>)\r
{\r
    var _S66 : vec2<u32> = vec2<u32>(arrayLength(&skinTargets_0), 24);\r
    var count_0 : u32 = _S66.x;\r
    var _S67 : vec2<u32> = vec2<u32>(arrayLength(&skinnedWords_0), 4);\r
    var words_0 : u32 = _S67.x;\r
    var _S68 : u32 = id_0.x;\r
    if((_S68 >= count_0))\r
    {\r
        return;\r
    }\r
    var _S69 : SkinTarget_std430_0 = skinTargets_0[_S68];\r
    var _S70 : u32 = _S69.source_0 * u32(7);\r
    var _S71 : u32 = (words_0 / u32(7) - count_0 + _S68) * u32(7);\r
    var _S72 : SkinnedVertex_0 = skinTarget_0(&(_S69), (bitcast<vec3<f32>>((vec3<u32>(skinnedWords_0[_S70], skinnedWords_0[_S70 + u32(1)], skinnedWords_0[_S70 + u32(2)])))), skinnedWords_0[_S70 + u32(3)], skinnedWords_0[_S70 + u32(4)]);\r
    var _S73 : vec3<u32> = (bitcast<vec3<u32>>((_S72.position_0)));\r
    skinnedWords_0[_S71] = _S73.x;\r
    skinnedWords_0[_S71 + u32(1)] = _S73.y;\r
    skinnedWords_0[_S71 + u32(2)] = _S73.z;\r
    skinnedWords_0[_S71 + u32(3)] = _S72.normal_1;\r
    skinnedWords_0[_S71 + u32(4)] = _S72.tangent_0;\r
    skinnedWords_0[_S71 + u32(5)] = skinnedWords_0[_S70 + u32(5)];\r
    skinnedWords_0[_S71 + u32(6)] = skinnedWords_0[_S70 + u32(6)];\r
    return;\r
}\r
\r
fn materialUv_0( m_1 : ptr<function, Material_std140_0>,  uv_1 : vec2<f32>) -> vec2<f32>\r
{\r
    return uv_1 * (*m_1).uvTransform_0.xy + (*m_1).uvTransform_0.zw;\r
}\r
\r
struct TextureSamples_0\r
{\r
     baseColor_1 : vec4<f32>,\r
     metallicRoughness_1 : vec4<f32>,\r
     normal_5 : vec3<f32>,\r
     occlusion_0 : f32,\r
     emissive_1 : vec3<f32>,\r
};\r
\r
fn defaultSamples_0() -> TextureSamples_0\r
{\r
    var s_1 : TextureSamples_0;\r
    var _S74 : vec4<f32> = vec4<f32>(1.0f);\r
    s_1.baseColor_1 = _S74;\r
    s_1.metallicRoughness_1 = _S74;\r
    s_1.normal_5 = vec3<f32>(0.5f, 0.5f, 1.0f);\r
    s_1.occlusion_0 = 1.0f;\r
    s_1.emissive_1 = vec3<f32>(1.0f);\r
    return s_1;\r
}\r
\r
fn fresnelSchlick_0( f0_0 : vec3<f32>,  voH_0 : f32) -> vec3<f32>\r
{\r
    var _S75 : f32 = 1.0f - voH_0;\r
    var _S76 : f32 = _S75 * _S75;\r
    return f0_0 + (vec3<f32>(1.0f) - f0_0) * vec3<f32>((_S76 * _S76 * _S75));\r
}\r
\r
fn distributionGGX_0( n_2 : vec3<f32>,  h_0 : vec3<f32>,  noH_0 : f32,  alpha_0 : f32) -> f32\r
{\r
    var _S77 : vec3<f32> = cross(n_2, h_0);\r
    var _S78 : f32 = noH_0 * alpha_0;\r
    var _S79 : f32 = alpha_0 / (dot(_S77, _S77) + _S78 * _S78);\r
    return _S79 * _S79 / 3.1415927410125732f;\r
}\r
\r
fn visibilitySmith_0( noV_0 : f32,  noL_0 : f32,  alpha_1 : f32) -> f32\r
{\r
    var _S80 : f32 = alpha_1 * alpha_1;\r
    var _S81 : f32 = 1.0f - _S80;\r
    return 0.5f / (noL_0 * sqrt(noV_0 * noV_0 * _S81 + _S80) + noV_0 * sqrt(noL_0 * noL_0 * _S81 + _S80));\r
}\r
\r
struct Surface_0\r
{\r
     baseColor_2 : vec3<f32>,\r
     metallic_0 : f32,\r
     roughness_0 : f32,\r
     normal_6 : vec3<f32>,\r
};\r
\r
fn shadeLightParts_0( s_2 : Surface_0,  v_0 : vec3<f32>,  l_0 : vec3<f32>,  illuminance_0 : vec3<f32>,  energy_0 : vec3<f32>,  diffuseWeight_0 : f32,  specularWeight_0 : f32) -> vec3<f32>\r
{\r
    var _S82 : vec3<f32> = normalize(v_0 + l_0);\r
    var _S83 : f32 = saturate(dot(s_2.normal_6, l_0));\r
    var _S84 : f32 = max(s_2.roughness_0, 0.045000001788139343f);\r
    var _S85 : f32 = _S84 * _S84;\r
    return (s_2.baseColor_2 * vec3<f32>(((1.0f - s_2.metallic_0) / 3.1415927410125732f)) * vec3<f32>(diffuseWeight_0) + fresnelSchlick_0(mix(vec3<f32>(0.039999999105930328f), s_2.baseColor_2, vec3<f32>(s_2.metallic_0)), saturate(dot(v_0, _S82))) * vec3<f32>((distributionGGX_0(s_2.normal_6, _S82, saturate(dot(s_2.normal_6, _S82)), _S85) * visibilitySmith_0(max(dot(s_2.normal_6, v_0), 9.9999997473787516e-05f), _S83, _S85))) * energy_0 * vec3<f32>(specularWeight_0)) * illuminance_0 * vec3<f32>(_S83);\r
}\r
\r
fn shadeLightCompensated_0( s_3 : Surface_0,  v_1 : vec3<f32>,  l_1 : vec3<f32>,  illuminance_1 : vec3<f32>,  energy_1 : vec3<f32>) -> vec3<f32>\r
{\r
    return shadeLightParts_0(s_3, v_1, l_1, illuminance_1, energy_1, 1.0f, 1.0f);\r
}\r
\r
struct GpuLight_0\r
{\r
     positionRange_0 : vec4<f32>,\r
     directionType_0 : vec4<f32>,\r
     color_0 : vec4<f32>,\r
     spot_0 : vec4<f32>,\r
};\r
\r
fn shadeArea_0( light_0 : GpuLight_0,  s_4 : Surface_0,  v_2 : vec3<f32>,  world_2 : vec3<f32>,  energy_2 : vec3<f32>) -> vec3<f32>\r
{\r
    var _S86 : vec3<f32> = light_0.directionType_0.xyz;\r
    var _S87 : vec3<f32> = light_0.spot_0.xyz;\r
    var _S88 : f32 = max(length(_S87), 9.9999997473787516e-05f);\r
    var _S89 : vec3<f32> = _S87 / vec3<f32>(_S88);\r
    var _S90 : vec3<f32> = cross(_S89, _S86);\r
    var _S91 : vec2<f32> = vec2<f32>(_S88, light_0.spot_0.w);\r
    var _S92 : vec3<f32> = world_2 - light_0.positionRange_0.xyz;\r
    var _S93 : f32 = dot(_S92, _S86);\r
    if((_S93 <= 0.0f))\r
    {\r
        return vec3<f32>(0.0f);\r
    }\r
    var _S94 : vec2<f32> = - _S91;\r
    var _S95 : vec2<f32> = clamp(vec2<f32>(dot(_S92, _S89), dot(_S92, _S90)), _S94, _S91);\r
    var _S96 : vec3<f32> = _S89 * vec3<f32>(_S95.x) + _S90 * vec3<f32>(_S95.y) - _S92;\r
    var _S97 : f32 = max(dot(_S96, _S96), 9.99999997475242708e-07f);\r
    var _S98 : vec3<f32> = _S96 / vec3<f32>(sqrt(_S97));\r
    var _S99 : f32 = light_0.positionRange_0.w;\r
    var _S100 : f32 = _S97 / (_S99 * _S99);\r
    var _S101 : f32 = saturate(1.0f - _S100 * _S100);\r
    var _S102 : vec3<f32> = light_0.color_0.xyz * vec3<f32>((_S101 * _S101 / _S97)) * vec3<f32>(max(- dot(_S98, _S86), 0.0f));\r
    var lit_2 : vec3<f32> = shadeLightParts_0(s_4, v_2, _S98, _S102, energy_2, 1.0f, 0.0f);\r
    var _S103 : vec3<f32> = reflect(- v_2, s_4.normal_6);\r
    var _S104 : f32 = - dot(_S103, _S86);\r
    var lit_3 : vec3<f32>;\r
    if((_S104 > 9.9999997473787516e-05f))\r
    {\r
        var _S105 : vec3<f32> = _S92 + _S103 * vec3<f32>((_S93 / _S104));\r
        var _S106 : vec2<f32> = clamp(vec2<f32>(dot(_S105, _S89), dot(_S105, _S90)), _S94, _S91);\r
        lit_3 = lit_2 + shadeLightParts_0(s_4, v_2, normalize(_S89 * vec3<f32>(_S106.x) + _S90 * vec3<f32>(_S106.y) - _S92), _S102, energy_2, 0.0f, 1.0f);\r
    }\r
    else\r
    {\r
        lit_3 = lit_2;\r
    }\r
    return lit_3;\r
}\r
\r
fn pointShadowFace_0( v_3 : vec3<f32>) -> u32\r
{\r
    var _S107 : vec3<f32> = abs(v_3);\r
    var _S108 : f32 = _S107.x;\r
    var _S109 : f32 = _S107.y;\r
    var _S110 : bool;\r
    if((_S108 >= _S109))\r
    {\r
        _S110 = (_S108 >= (_S107.z));\r
    }\r
    else\r
    {\r
        _S110 = false;\r
    }\r
    var _S111 : i32;\r
    if(_S110)\r
    {\r
        if(((v_3.x) > 0.0f))\r
        {\r
            _S111 = i32(0);\r
        }\r
        else\r
        {\r
            _S111 = i32(1);\r
        }\r
        return u32(_S111);\r
    }\r
    if((_S109 >= (_S107.z)))\r
    {\r
        if(((v_3.y) > 0.0f))\r
        {\r
            _S111 = i32(2);\r
        }\r
        else\r
        {\r
            _S111 = i32(3);\r
        }\r
        return u32(_S111);\r
    }\r
    if(((v_3.z) > 0.0f))\r
    {\r
        _S111 = i32(4);\r
    }\r
    else\r
    {\r
        _S111 = i32(5);\r
    }\r
    return u32(_S111);\r
}\r
\r
fn shadingMode_0() -> u32\r
{\r
    return u32(frame_0.sky_0.z);\r
}\r
\r
fn orthographic_0() -> bool\r
{\r
    return ((frame_0.camera_0[i32(2)].w) > 0.5f);\r
}\r
\r
fn towardEye_0( _S112 : vec3<f32>) -> vec3<f32>\r
{\r
    var _S113 : vec3<f32>;\r
    if(orthographic_0())\r
    {\r
        _S113 = - frame_0.camera_0[i32(2)].xyz;\r
    }\r
    else\r
    {\r
        _S113 = normalize(frame_0.eye_0.xyz - _S112);\r
    }\r
    return _S113;\r
}\r
\r
fn WebResources_dfg_0( noV_1 : f32,  roughness_1 : f32) -> vec2<f32>\r
{\r
    return (textureSampleLevel((dfgTable_0), (linearClamp_0), (vec2<f32>(noV_1, roughness_1)), (0.0f))).xy;\r
}\r
\r
fn transformPoint_1( _S114 : vec3<f32>) -> vec4<f32>\r
{\r
    return frame_0.view_0[i32(0)] * vec4<f32>(_S114.x) + frame_0.view_0[i32(1)] * vec4<f32>(_S114.y) + frame_0.view_0[i32(2)] * vec4<f32>(_S114.z) + frame_0.view_0[i32(3)];\r
}\r
\r
fn viewDepth_0( _S115 : vec3<f32>) -> f32\r
{\r
    return - transformPoint_1(_S115).z;\r
}\r
\r
fn WebResources_light_0( index_1 : u32) -> GpuLight_0\r
{\r
    var _S116 : GpuLight_std430_0 = lights_0[index_1];\r
    var _S117 : GpuLight_0 = GpuLight_0( _S116.positionRange_0, _S116.directionType_0, _S116.color_0, _S116.spot_0 );\r
    return _S117;\r
}\r
\r
fn WebResources_shadowView_0( index_2 : u32) -> ShadowView_0\r
{\r
    var _S118 : ShadowView_std430_0 = shadows_0[index_2];\r
    var _S119 : ShadowView_0 = ShadowView_0( _S118.viewProjection_1, _S118.tile_0, _S118.params_0 );\r
    return _S119;\r
}\r
\r
fn clusterSlice_0( _S120 : f32) -> u32\r
{\r
    var _S121 : f32;\r
    if(orthographic_0())\r
    {\r
        _S121 = _S120;\r
    }\r
    else\r
    {\r
        _S121 = log(max(_S120, 9.99999997475242708e-07f));\r
    }\r
    return u32(clamp(floor(_S121 * frame_0.clusterDepth_0.z + frame_0.clusterDepth_0.w), 0.0f, 23.0f));\r
}\r
\r
fn clusterIndex_0( _S122 : vec2<f32>,  _S123 : f32) -> u32\r
{\r
    return (clusterSlice_0(_S123) * u32(9) + min(u32(_S122.y / frame_0.projection_0.w * 9.0f), u32(8))) * u32(16) + min(u32(_S122.x / frame_0.projection_0.z * 16.0f), u32(15));\r
}\r
\r
fn WebResources_clusterWord_0( index_3 : u32) -> u32\r
{\r
    return clusters_0[index_3];\r
}\r
\r
fn skyDirection_0( _S124 : vec3<f32>) -> vec3<f32>\r
{\r
    var _S125 : f32 = _S124.x;\r
    var _S126 : f32 = frame_0.sky_0.x;\r
    var _S127 : f32 = _S124.z;\r
    var _S128 : f32 = frame_0.sky_0.y;\r
    return vec3<f32>(_S125 * _S126 - _S127 * _S128, _S124.y, _S125 * _S128 + _S127 * _S126);\r
}\r
\r
fn irradianceSH_0( _S129 : vec3<f32>) -> vec3<f32>\r
{\r
    var _S130 : f32 = _S129.y;\r
    var _S131 : f32 = _S129.z;\r
    var _S132 : f32 = _S129.x;\r
    var _S133 : f32 = 1.0925480127334595f * _S132;\r
    return max(frame_0.sh_0[i32(0)].xyz * vec3<f32>(0.28209498524665833f) + frame_0.sh_0[i32(1)].xyz * vec3<f32>((0.48860299587249756f * _S130)) + frame_0.sh_0[i32(2)].xyz * vec3<f32>((0.48860299587249756f * _S131)) + frame_0.sh_0[i32(3)].xyz * vec3<f32>((0.48860299587249756f * _S132)) + frame_0.sh_0[i32(4)].xyz * vec3<f32>((_S133 * _S130)) + frame_0.sh_0[i32(5)].xyz * vec3<f32>((1.0925480127334595f * _S130 * _S131)) + frame_0.sh_0[i32(6)].xyz * vec3<f32>((0.31539198756217957f * (3.0f * _S131 * _S131 - 1.0f))) + frame_0.sh_0[i32(7)].xyz * vec3<f32>((_S133 * _S131)) + frame_0.sh_0[i32(8)].xyz * vec3<f32>((0.54627400636672974f * (_S132 * _S132 - _S130 * _S130))), vec3<f32>(0.0f));\r
}\r
\r
fn shadeSurface_0( _S134 : Surface_0,  _S135 : vec3<f32>,  _S136 : vec3<f32>,  _S137 : vec2<f32>,  _S138 : f32) -> vec3<f32>\r
{\r
    var cascade_0 : u32;\r
    var k_1 : u32;\r
    var visibility_0 : f32;\r
    var _S139 : vec3<f32> = towardEye_0(_S135);\r
    var _S140 : f32 = max(dot(_S134.normal_6, _S139), 9.9999997473787516e-05f);\r
    var _S141 : f32 = max(_S134.roughness_0, 0.045000001788139343f);\r
    var _S142 : vec3<f32> = mix(vec3<f32>(0.039999999105930328f), _S134.baseColor_2, vec3<f32>(_S134.metallic_0));\r
    var _S143 : vec2<f32> = WebResources_dfg_0(_S140, _S141);\r
    var _S144 : f32 = _S143.y;\r
    var _S145 : vec3<f32> = vec3<f32>(1.0f);\r
    var _S146 : vec3<f32> = _S145 + _S142 * vec3<f32>((1.0f / max(_S144, 9.9999997473787516e-05f) - 1.0f));\r
    var _S147 : f32 = viewDepth_0(_S135);\r
    var color_1 : vec3<f32> = vec3<f32>(0.0f);\r
    var _S148 : bool = (shadingMode_0()) == u32(1);\r
    var color_2 : vec3<f32>;\r
    if(_S148)\r
    {\r
        var soft_0 : Surface_0 = _S134;\r
        soft_0.roughness_0 = max(_S141, 0.25f);\r
        var _S149 : f32 = 1.0f / frame_0.eye_0.w;\r
        color_2 = shadeLightCompensated_0(soft_0, _S139, normalize(vec3<f32>(0.44999998807907104f, 0.80000001192092896f, 0.40000000596046448f)), vec3<f32>((6.9115042686462402f * _S149)), _S146) + _S134.baseColor_2 * vec3<f32>(((1.0f - _S134.metallic_0) * 0.5f * _S140 * _S149));\r
    }\r
    else\r
    {\r
        color_2 = color_1;\r
    }\r
    var _S150 : u32;\r
    if(_S148)\r
    {\r
        _S150 = u32(0);\r
    }\r
    else\r
    {\r
        _S150 = frame_0.counts_0.x;\r
    }\r
    var i_1 : u32 = u32(0);\r
    loop\r
    {\r
        if((i_1 < _S150))\r
        {\r
        }\r
        else\r
        {\r
            break;\r
        }\r
        var _S151 : GpuLight_0 = WebResources_light_0(i_1);\r
        if(u32(_S151.directionType_0.w) == u32(4))\r
        {\r
            color_2 = color_2 + _S134.baseColor_2 * vec3<f32>(((1.0f - _S134.metallic_0) / 3.1415927410125732f)) * mix(_S151.spot_0.xyz, _S151.color_0.xyz, vec3<f32>((dot(_S134.normal_6, _S151.directionType_0.xyz) * 0.5f + 0.5f))) * vec3<f32>(_S138);\r
            i_1 = i_1 + u32(1);\r
            continue;\r
        }\r
        var _S152 : f32 = _S151.color_0.w;\r
        var _S153 : bool;\r
        if((_S152 >= 0.0f))\r
        {\r
            _S153 = ((frame_0.counts_0.w) > u32(0));\r
        }\r
        else\r
        {\r
            _S153 = false;\r
        }\r
        if(_S153)\r
        {\r
            var _S154 : u32 = frame_0.counts_0.w;\r
            cascade_0 = _S154;\r
            k_1 = u32(0);\r
            loop\r
            {\r
                if((k_1 < _S154))\r
                {\r
                }\r
                else\r
                {\r
                    break;\r
                }\r
                var _S155 : bool;\r
                if(cascade_0 == _S154)\r
                {\r
                    _S155 = (_S147 < (frame_0.cascadeSplits_0[k_1]));\r
                }\r
                else\r
                {\r
                    _S155 = false;\r
                }\r
                if(_S155)\r
                {\r
                    cascade_0 = k_1;\r
                }\r
                k_1 = k_1 + u32(1);\r
            }\r
            if((cascade_0 < _S154))\r
            {\r
                visibility_0 = sampleShadow_0(WebResources_shadowView_0(u32(_S152) + cascade_0), _S135, _S136, 0.0f);\r
            }\r
            else\r
            {\r
                visibility_0 = 1.0f;\r
            }\r
        }\r
        else\r
        {\r
            visibility_0 = 1.0f;\r
        }\r
        var color_3 : vec3<f32>;\r
        if((visibility_0 > 0.0f))\r
        {\r
            color_3 = color_2 + shadeLightCompensated_0(_S134, _S139, - _S151.directionType_0.xyz, _S151.color_0.xyz * vec3<f32>(visibility_0), _S146);\r
        }\r
        else\r
        {\r
            color_3 = color_2;\r
        }\r
        color_2 = color_3;\r
        i_1 = i_1 + u32(1);\r
    }\r
    var _S156 : u32 = clusterIndex_0(_S137, _S147) * u32(64);\r
    if(_S148)\r
    {\r
        _S150 = u32(0);\r
    }\r
    else\r
    {\r
        _S150 = WebResources_clusterWord_0(_S156);\r
    }\r
    cascade_0 = u32(0);\r
    loop\r
    {\r
        if((cascade_0 < _S150))\r
        {\r
        }\r
        else\r
        {\r
            break;\r
        }\r
        var _S157 : GpuLight_0 = WebResources_light_0(WebResources_clusterWord_0(_S156 + u32(1) + cascade_0));\r
        var _S158 : u32 = u32(_S157.directionType_0.w);\r
        if(_S158 == u32(3))\r
        {\r
            color_2 = color_2 + shadeArea_0(_S157, _S134, _S139, _S135, _S146);\r
            cascade_0 = cascade_0 + u32(1);\r
            continue;\r
        }\r
        var _S159 : vec3<f32> = _S157.positionRange_0.xyz - _S135;\r
        var _S160 : f32 = max(dot(_S159, _S159), 9.99999993922529029e-09f);\r
        var _S161 : f32 = sqrt(_S160);\r
        var _S162 : vec3<f32> = _S159 / vec3<f32>(_S161);\r
        var _S163 : f32 = _S157.positionRange_0.w;\r
        var _S164 : f32 = _S160 / (_S163 * _S163);\r
        var _S165 : f32 = saturate(1.0f - _S164 * _S164);\r
        var attenuation_0 : f32 = _S165 * _S165 / _S160;\r
        if(_S158 == u32(2))\r
        {\r
            var _S166 : f32 = saturate((dot(_S157.directionType_0.xyz, - _S162) - _S157.spot_0.x) * _S157.spot_0.y);\r
            visibility_0 = attenuation_0 * (_S166 * _S166);\r
        }\r
        else\r
        {\r
            visibility_0 = attenuation_0;\r
        }\r
        if((visibility_0 <= 0.0f))\r
        {\r
            cascade_0 = cascade_0 + u32(1);\r
            continue;\r
        }\r
        var _S167 : f32 = _S157.color_0.w;\r
        var attenuation_1 : f32;\r
        if((_S167 >= 0.0f))\r
        {\r
            var index_4 : u32 = u32(_S167);\r
            if(_S158 == u32(1))\r
            {\r
                k_1 = index_4 + pointShadowFace_0(- _S159);\r
            }\r
            else\r
            {\r
                k_1 = index_4;\r
            }\r
            attenuation_1 = visibility_0 * sampleShadow_0(WebResources_shadowView_0(k_1), _S135, _S136, _S161);\r
        }\r
        else\r
        {\r
            attenuation_1 = visibility_0;\r
        }\r
        color_2 = color_2 + shadeLightCompensated_0(_S134, _S139, _S162, _S157.color_0.xyz * vec3<f32>(attenuation_1), _S146);\r
        cascade_0 = cascade_0 + u32(1);\r
    }\r
    var _S168 : u32 = frame_0.counts_0.z;\r
    if((_S168 > u32(0)))\r
    {\r
        color_2 = color_2 + (_S134.baseColor_2 * vec3<f32>((1.0f - _S134.metallic_0)) * irradianceSH_0(skyDirection_0(_S134.normal_6)) + prefilteredRadiance_0(skyDirection_0(reflect(- _S139, _S134.normal_6)), _S134.roughness_0 * f32(_S168 - u32(1))) * (vec3<f32>(_S143.x) * (_S145 - _S142) + vec3<f32>(_S144) * _S142) * _S146) * frame_0.ambient_0.xyz * vec3<f32>((_S138 * frame_0.background_0.w));\r
    }\r
    return color_2;\r
}\r
\r
fn shadeMesh_0( _S169 : ptr<function, Material_std140_0>,  _S170 : TextureSamples_0,  _S171 : MeshVaryings_0,  _S172 : bool) -> vec4<f32>\r
{\r
    var _S173 : vec4<f32> = (*_S169).baseColor_0;\r
    var _S174 : vec4<f32> = (*_S169).baseColor_0 * _S170.baseColor_1;\r
    var n_3 : vec3<f32> = normalize(_S171.normal_4);\r
    var _S175 : u32 = (*_S169).extra_0.y;\r
    var _S176 : bool;\r
    if(((_S175 & (u32(4)))) != u32(0))\r
    {\r
        _S176 = !_S172;\r
    }\r
    else\r
    {\r
        _S176 = false;\r
    }\r
    var n_4 : vec3<f32>;\r
    if(_S176)\r
    {\r
        n_4 = - n_3;\r
    }\r
    else\r
    {\r
        n_4 = n_3;\r
    }\r
    var _S177 : u32 = shadingMode_0();\r
    if(_S177 == u32(3))\r
    {\r
        return vec4<f32>(mix(saturate(_S173.xyz + (*_S169).emissive_0.xyz), vec3<f32>(1.0f), vec3<f32>(0.34999999403953552f)), 1.0f);\r
    }\r
    if(((_S175 & (u32(8)))) != u32(0))\r
    {\r
        var _S178 : f32 = abs(dot(n_3, towardEye_0(_S171.world_1)));\r
        var _S179 : f32 = smoothstep(0.75f, 1.0f, _S178);\r
        var _S180 : vec3<f32> = mix((*_S169).emissive_0.xyz, vec3<f32>(1.0f), vec3<f32>(_S179));\r
        if(_S177 == u32(2))\r
        {\r
            n_4 = _S180;\r
        }\r
        else\r
        {\r
            n_4 = _S180 / vec3<f32>(frame_0.eye_0.w);\r
        }\r
        return vec4<f32>(n_4, _S178 * _S178 * mix(0.60000002384185791f, 1.0f, _S179));\r
    }\r
    if(_S177 == u32(2))\r
    {\r
        return vec4<f32>(_S173.xyz * vec3<f32>((0.30000001192092896f + 0.69999998807907104f * max(dot(n_4, towardEye_0(_S171.world_1)), 0.0f))) + (*_S169).emissive_0.xyz, _S174.w);\r
    }\r
    var _S181 : vec3<f32> = _S171.tangent_3.xyz;\r
    var _S182 : vec3<f32> = normalize(_S181 - n_4 * vec3<f32>(dot(n_4, _S181)));\r
    var _S183 : vec3<f32> = cross(n_4, _S182) * vec3<f32>(_S171.tangent_3.w);\r
    var _S184 : vec3<f32> = _S170.normal_5 * vec3<f32>(2.0f) - vec3<f32>(1.0f);\r
    var local_0 : vec3<f32> = _S184;\r
    var _S185 : vec4<f32> = (*_S169).metallicRoughness_0;\r
    var _S186 : vec2<f32> = _S184.xy * vec2<f32>((*_S169).metallicRoughness_0.z);\r
    local_0.x = _S186.x;\r
    local_0.y = _S186.y;\r
    var _S187 : vec3<f32> = _S182 * vec3<f32>(local_0.x) + _S183 * vec3<f32>(local_0.y) + n_4 * vec3<f32>(local_0.z);\r
    var surface_0 : Surface_0;\r
    surface_0.baseColor_2 = _S174.xyz;\r
    surface_0.metallic_0 = saturate((*_S169).metallicRoughness_0.x * _S170.metallicRoughness_1.z);\r
    surface_0.roughness_0 = saturate((*_S169).metallicRoughness_0.y * _S170.metallicRoughness_1.y);\r
    var _S188 : vec3<f32>;\r
    if(((dot(_S187, _S187)) > 9.999999960041972e-13f))\r
    {\r
        _S188 = normalize(_S187);\r
    }\r
    else\r
    {\r
        _S188 = n_4;\r
    }\r
    surface_0.normal_6 = _S188;\r
    return vec4<f32>(shadeSurface_0(surface_0, _S171.world_1, n_4, _S171.position_3.xy, 1.0f + _S185.w * (_S170.occlusion_0 - 1.0f)) + (*_S169).emissive_0.xyz * _S170.emissive_1 / vec3<f32>(frame_0.eye_0.w), _S174.w);\r
}\r
\r
fn shade_0( input_0 : MeshVaryings_0,  frontFacing_0 : bool) -> vec4<f32>\r
{\r
    var _S189 : Material_std140_0 = material_0;\r
    var _S190 : vec2<f32> = materialUv_0(&(_S189), input_0.uv_0);\r
    var s_5 : TextureSamples_0 = defaultSamples_0();\r
    if((material_0.textures_0.x) != u32(4294967295))\r
    {\r
        s_5.baseColor_1 = (textureSample((baseColorTexture_0), (linearRepeat_0), (_S190)));\r
    }\r
    if((material_0.textures_0.y) != u32(4294967295))\r
    {\r
        s_5.metallicRoughness_1 = (textureSample((metallicRoughnessTexture_0), (linearRepeat_0), (_S190)));\r
    }\r
    if((material_0.textures_0.z) != u32(4294967295))\r
    {\r
        s_5.normal_5 = (textureSample((normalTexture_0), (linearRepeat_0), (_S190))).xyz;\r
    }\r
    if((material_0.textures_0.w) != u32(4294967295))\r
    {\r
        s_5.occlusion_0 = (textureSample((occlusionTexture_0), (linearRepeat_0), (_S190))).x;\r
    }\r
    if((material_0.extra_0.x) != u32(4294967295))\r
    {\r
        s_5.emissive_1 = (textureSample((emissiveTexture_0), (linearRepeat_0), (_S190))).xyz;\r
    }\r
    var _S191 : vec4<f32> = shadeMesh_0(&(_S189), s_5, input_0, frontFacing_0);\r
    var _S192 : bool;\r
    if((((material_0.extra_0.y) & (u32(1)))) != u32(0))\r
    {\r
        _S192 = ((_S191.w) < (material_0.emissive_0.w));\r
    }\r
    else\r
    {\r
        _S192 = false;\r
    }\r
    if(_S192)\r
    {\r
        discard;\r
    }\r
    return _S191;\r
}\r
\r
fn toneMapAcesInverse_0( y_0 : vec3<f32>) -> vec3<f32>\r
{\r
    var _S193 : vec3<f32> = vec3<f32>(2.4300000667572021f) * y_0 - vec3<f32>(2.5099999904632568f);\r
    var _S194 : vec3<f32> = vec3<f32>(0.5899999737739563f) * y_0 - vec3<f32>(0.029999999329447746f);\r
    var _S195 : vec3<f32> = vec3<f32>(0.0f);\r
    return max((- _S194 - sqrt(max(_S194 * _S194 - vec3<f32>(0.56000000238418579f) * _S193 * y_0, _S195))) / (vec3<f32>(2.0f) * _S193), _S195);\r
}\r
\r
fn toneMapAces_0( color_4 : vec3<f32>) -> vec3<f32>\r
{\r
    return saturate(color_4 * (vec3<f32>(2.5099999904632568f) * color_4 + vec3<f32>(0.029999999329447746f)) / (color_4 * (vec3<f32>(2.4300000667572021f) * color_4 + vec3<f32>(0.5899999737739563f)) + vec3<f32>(0.14000000059604645f)));\r
}\r
\r
struct pixelOutput_0\r
{\r
    @location(0) output_0 : vec4<f32>,\r
};\r
\r
struct pixelInput_0\r
{\r
    @location(0) world_3 : vec3<f32>,\r
    @location(1) normal_7 : vec3<f32>,\r
    @location(2) tangent_4 : vec4<f32>,\r
    @location(3) uv_2 : vec2<f32>,\r
};\r
\r
fn fogVisibility_0( _S196 : vec3<f32>) -> f32\r
{\r
    var _S197 : f32 = frame_0.fog_0.w;\r
    if((_S197 <= 0.0f))\r
    {\r
        return 1.0f;\r
    }\r
    var _S198 : vec4<f32> = frame_0.fogEye_0;\r
    var _S199 : f32 = clamp(frame_0.ambient_0.w * (_S196.y - frame_0.fogEye_0.y), -20.0f, 20.0f);\r
    var thinning_0 : f32;\r
    if(((abs(_S199)) > 0.0010000000474974513f))\r
    {\r
        thinning_0 = (1.0f - exp(- _S199)) / _S199;\r
    }\r
    else\r
    {\r
        thinning_0 = 1.0f;\r
    }\r
    return exp(- _S197 * thinning_0 * distance(_S196, _S198.xyz));\r
}\r
\r
fn mixFog_0( _S200 : vec3<f32>,  _S201 : f32) -> vec3<f32>\r
{\r
    var _S202 : vec4<f32> = frame_0.fog_0;\r
    if(((frame_0.fog_0.w) <= 0.0f))\r
    {\r
        return _S200;\r
    }\r
    if(((frame_0.fogEye_0.w) < 1.5f))\r
    {\r
        return mix(_S202.xyz, _S200, vec3<f32>(_S201));\r
    }\r
    var _S203 : vec3<f32> = vec3<f32>(0.98000001907348633f);\r
    var _S204 : vec3<f32> = vec3<f32>(_S201);\r
    return toneMapAcesInverse_0(min(mix(_S202.xyz, toneMapAces_0(_S200), _S204), _S203)) + max(_S200 - toneMapAcesInverse_0(_S203), vec3<f32>(0.0f)) * _S204;\r
}\r
\r
fn exposeWithFog_0( _S205 : vec3<f32>,  _S206 : vec3<f32>) -> vec3<f32>\r
{\r
    var _S207 : u32 = shadingMode_0();\r
    if((_S207 >= u32(2)))\r
    {\r
        var _S208 : vec3<f32>;\r
        if(((frame_0.fogEye_0.w) < 1.5f))\r
        {\r
            _S208 = _S205;\r
        }\r
        else\r
        {\r
            _S208 = toneMapAcesInverse_0(min(_S205, vec3<f32>(0.98000001907348633f)));\r
        }\r
        return _S208;\r
    }\r
    if(_S207 == u32(1))\r
    {\r
        return _S205 * vec3<f32>(frame_0.eye_0.w);\r
    }\r
    return mixFog_0(_S205 * vec3<f32>(frame_0.eye_0.w), fogVisibility_0(_S206));\r
}\r
\r
fn objectAlpha_0( _S209 : u32) -> f32\r
{\r
    return f32(instances_0[_S209].ids_1.w % u32(256)) / 255.0f;\r
}\r
\r
@fragment\r
fn meshFragment( _S210 : pixelInput_0, @builtin(front_facing) frontFacing_1 : bool, @builtin(position) position_4 : vec4<f32>) -> pixelOutput_0\r
{\r
    var _S211 : MeshVaryings_0 = MeshVaryings_0( position_4, _S210.world_3, _S210.normal_7, _S210.tangent_4, _S210.uv_2 );\r
    var _S212 : vec4<f32> = shade_0(_S211, frontFacing_1);\r
    var _S213 : pixelOutput_0 = pixelOutput_0( vec4<f32>(exposeWithFog_0(_S212.xyz, _S210.world_3), objectAlpha_0(draw_0.ids_0.x)) );\r
    return _S213;\r
}\r
\r
struct pixelOutput_1\r
{\r
    @location(0) output_1 : vec4<f32>,\r
};\r
\r
@fragment\r
fn maskFragment() -> pixelOutput_1\r
{\r
    var _S214 : pixelOutput_1 = pixelOutput_1( vec4<f32>(1.0f) );\r
    return _S214;\r
}\r
\r
struct pixelOutput_2\r
{\r
    @interpolate(flat) @location(0) output_2 : u32,\r
};\r
\r
@fragment\r
fn pickFragment() -> pixelOutput_2\r
{\r
    var _S215 : pixelOutput_2 = pixelOutput_2( draw_0.ids_0.x + u32(1) );\r
    return _S215;\r
}\r
\r
struct pixelOutput_3\r
{\r
    @location(0) output_3 : vec4<f32>,\r
};\r
\r
struct pixelInput_1\r
{\r
    @location(0) world_4 : vec3<f32>,\r
    @location(1) normal_8 : vec3<f32>,\r
    @location(2) tangent_5 : vec4<f32>,\r
    @location(3) uv_3 : vec2<f32>,\r
};\r
\r
@fragment\r
fn blendFragment( _S216 : pixelInput_1, @builtin(front_facing) frontFacing_2 : bool, @builtin(position) position_5 : vec4<f32>) -> pixelOutput_3\r
{\r
    var _S217 : MeshVaryings_0 = MeshVaryings_0( position_5, _S216.world_4, _S216.normal_8, _S216.tangent_5, _S216.uv_3 );\r
    var _S218 : vec4<f32> = shade_0(_S217, frontFacing_2);\r
    var _S219 : pixelOutput_3 = pixelOutput_3( vec4<f32>(exposeWithFog_0(_S218.xyz, _S216.world_4), _S218.w) );\r
    return _S219;\r
}\r
\r
struct pixelOutput_4\r
{\r
    @location(0) output_4 : vec4<f32>,\r
};\r
\r
struct pixelInput_2\r
{\r
    @location(0) world_5 : vec3<f32>,\r
    @location(1) normal_9 : vec3<f32>,\r
    @location(2) tangent_6 : vec4<f32>,\r
    @location(3) uv_4 : vec2<f32>,\r
};\r
\r
fn decalPlace_0( _S220 : vec3<f32>) -> vec3<f32>\r
{\r
    var _S221 : vec4<f32> = vec4<f32>(_S220, 1.0f);\r
    return vec3<f32>(dot(decal_0.rows_1[i32(0)], _S221), dot(decal_0.rows_1[i32(1)], _S221), dot(decal_0.rows_1[i32(2)], _S221));\r
}\r
\r
fn shadeDecal_0( _S222 : ptr<function, Material_std140_0>,  _S223 : vec4<f32>,  _S224 : MeshVaryings_0,  _S225 : bool) -> vec4<f32>\r
{\r
    var s_6 : TextureSamples_0 = defaultSamples_0();\r
    s_6.baseColor_1 = _S223;\r
    s_6.emissive_1 = _S223.xyz;\r
    var _S226 : vec4<f32> = shadeMesh_0(&((*_S222)), s_6, _S224, _S225);\r
    var n_5 : vec3<f32> = normalize(_S224.normal_4);\r
    var n_6 : vec3<f32>;\r
    if(!_S225)\r
    {\r
        n_6 = - n_5;\r
    }\r
    else\r
    {\r
        n_6 = n_5;\r
    }\r
    var _S227 : f32 = decal_0.up_0.w;\r
    return vec4<f32>(_S226.xyz, _S226.w * smoothstep(_S227, min(_S227 + 0.15000000596046448f, 1.0f), dot(n_6, decal_0.up_0.xyz) + 0.0010000000474974513f));\r
}\r
\r
@fragment\r
fn decalFragment( _S228 : pixelInput_2, @builtin(front_facing) frontFacing_3 : bool, @builtin(position) position_6 : vec4<f32>) -> pixelOutput_4\r
{\r
    var _S229 : MeshVaryings_0 = MeshVaryings_0( position_6, _S228.world_5, _S228.normal_9, _S228.tangent_6, _S228.uv_4 );\r
    var _S230 : vec3<f32> = decalPlace_0(_S228.world_5);\r
    var _S231 : vec4<f32> = vec4<f32>(1.0f);\r
    var picture_0 : vec4<f32>;\r
    if((material_0.textures_0.x) != u32(4294967295))\r
    {\r
        picture_0 = (textureSample((baseColorTexture_0), (linearClamp_0), (_S230.xz + vec2<f32>(0.5f))));\r
    }\r
    else\r
    {\r
        picture_0 = _S231;\r
    }\r
    var _S232 : Material_std140_0 = material_0;\r
    var _S233 : vec4<f32> = shadeDecal_0(&(_S232), picture_0, _S229, frontFacing_3);\r
    var _S234 : vec3<f32> = abs(_S230);\r
    var _S235 : bool;\r
    if(((max(_S234.x, max(_S234.y, _S234.z))) > 0.5f))\r
    {\r
        _S235 = true;\r
    }\r
    else\r
    {\r
        _S235 = ((_S233.w) < 0.0020000000949949026f);\r
    }\r
    if(_S235)\r
    {\r
        discard;\r
    }\r
    var _S236 : pixelOutput_4 = pixelOutput_4( vec4<f32>(exposeWithFog_0(_S233.xyz, _S228.world_5), _S233.w) );\r
    return _S236;\r
}\r
\r
struct vertexOutput_0\r
{\r
    @builtin(position) output_5 : vec4<f32>,\r
};\r
\r
fn transformPoint_2( _S237 : u32,  _S238 : vec3<f32>) -> vec4<f32>\r
{\r
    return shadows_0[_S237].viewProjection_1[i32(0)] * vec4<f32>(_S238.x) + shadows_0[_S237].viewProjection_1[i32(1)] * vec4<f32>(_S238.y) + shadows_0[_S237].viewProjection_1[i32(2)] * vec4<f32>(_S238.z) + shadows_0[_S237].viewProjection_1[i32(3)];\r
}\r
\r
@vertex\r
fn shadowVertex(@builtin(vertex_index) vertexId_2 : u32) -> vertexOutput_0\r
{\r
    var _S239 : vec4<f32> = vec4<f32>(vertexPosition_0(vertexId_2 + instances_0[draw_0.ids_0.x].ids_1.x), 1.0f);\r
    var _S240 : vertexOutput_0 = vertexOutput_0( transformPoint_2(shadow_1.ids_0.x, vec3<f32>(dot(instances_0[draw_0.ids_0.x].rows_0[i32(0)], _S239), dot(instances_0[draw_0.ids_0.x].rows_0[i32(1)], _S239), dot(instances_0[draw_0.ids_0.x].rows_0[i32(2)], _S239))) );\r
    return _S240;\r
}\r
\r
struct vertexOutput_1\r
{\r
    @builtin(position) output_6 : vec4<f32>,\r
};\r
\r
@vertex\r
fn skyVertex(@builtin(vertex_index) id_1 : u32) -> vertexOutput_1\r
{\r
    var _S241 : f32;\r
    if(id_1 == u32(1))\r
    {\r
        _S241 = 3.0f;\r
    }\r
    else\r
    {\r
        _S241 = -1.0f;\r
    }\r
    var _S242 : f32;\r
    if(id_1 == u32(2))\r
    {\r
        _S242 = 3.0f;\r
    }\r
    else\r
    {\r
        _S242 = -1.0f;\r
    }\r
    var _S243 : vertexOutput_1 = vertexOutput_1( vec4<f32>(_S241, _S242, 0.0f, 1.0f) );\r
    return _S243;\r
}\r
\r
struct pixelOutput_5\r
{\r
    @location(0) output_7 : vec4<f32>,\r
};\r
\r
fn skyRadiance_0( _S244 : vec2<f32>) -> vec3<f32>\r
{\r
    var _S245 : bool;\r
    if((frame_0.counts_0.z) == u32(0))\r
    {\r
        _S245 = true;\r
    }\r
    else\r
    {\r
        _S245 = ((frame_0.grid_0.z) > 0.5f);\r
    }\r
    if(_S245)\r
    {\r
        return frame_0.background_0.xyz;\r
    }\r
    return WebResources_environment_0(skyDirection_0(normalize(frame_0.camera_0[i32(2)].xyz + frame_0.camera_0[i32(0)].xyz * vec3<f32>((_S244.x / frame_0.projection_0.z * 2.0f - 1.0f)) + frame_0.camera_0[i32(1)].xyz * vec3<f32>((1.0f - _S244.y / frame_0.projection_0.w * 2.0f)))), 0.0f) * vec3<f32>(frame_0.background_0.w);\r
}\r
\r
@fragment\r
fn skyFragment(@builtin(position) position_7 : vec4<f32>) -> pixelOutput_5\r
{\r
    var _S246 : pixelOutput_5 = pixelOutput_5( vec4<f32>(skyRadiance_0(position_7.xy) * vec3<f32>(frame_0.eye_0.w), 0.0f) );\r
    return _S246;\r
}\r
\r
fn gridCorner_0( id_2 : u32,  extent_0 : f32) -> vec2<f32>\r
{\r
    var _S247 : u32;\r
    if((id_2 < u32(3)))\r
    {\r
        _S247 = id_2;\r
    }\r
    else\r
    {\r
        var _S248 : i32;\r
        if(id_2 == u32(3))\r
        {\r
            _S248 = i32(2);\r
        }\r
        else\r
        {\r
            if(id_2 == u32(4))\r
            {\r
                _S248 = i32(1);\r
            }\r
            else\r
            {\r
                _S248 = i32(3);\r
            }\r
        }\r
        _S247 = u32(_S248);\r
    }\r
    var _S249 : f32;\r
    if(((_S247 & (u32(1)))) != u32(0))\r
    {\r
        _S249 = extent_0;\r
    }\r
    else\r
    {\r
        _S249 = - extent_0;\r
    }\r
    var _S250 : f32;\r
    if(((_S247 & (u32(2)))) != u32(0))\r
    {\r
        _S250 = extent_0;\r
    }\r
    else\r
    {\r
        _S250 = - extent_0;\r
    }\r
    return vec2<f32>(_S249, _S250);\r
}\r
\r
fn gridWorld_0( coord_0 : vec2<f32>,  plane_0 : f32) -> vec3<f32>\r
{\r
    if((plane_0 > 1.5f))\r
    {\r
        return vec3<f32>(0.0f, coord_0.y, coord_0.x);\r
    }\r
    if((plane_0 > 0.5f))\r
    {\r
        return vec3<f32>(coord_0.x, coord_0.y, 0.0f);\r
    }\r
    return vec3<f32>(coord_0.x, 0.0f, coord_0.y);\r
}\r
\r
struct GridVaryings_0\r
{\r
    @builtin(position) position_8 : vec4<f32>,\r
    @location(0) coord_1 : vec2<f32>,\r
};\r
\r
fn transformPoint_3( _S251 : vec3<f32>) -> vec4<f32>\r
{\r
    return frame_0.viewProjection_0[i32(0)] * vec4<f32>(_S251.x) + frame_0.viewProjection_0[i32(1)] * vec4<f32>(_S251.y) + frame_0.viewProjection_0[i32(2)] * vec4<f32>(_S251.z) + frame_0.viewProjection_0[i32(3)];\r
}\r
\r
@vertex\r
fn gridVertex(@builtin(vertex_index) id_3 : u32) -> GridVaryings_0\r
{\r
    var output_8 : GridVaryings_0;\r
    var _S252 : vec2<f32> = gridCorner_0(id_3, frame_0.grid_0.y);\r
    output_8.coord_1 = _S252;\r
    output_8.position_8 = transformPoint_3(gridWorld_0(_S252, frame_0.grid_0.x));\r
    output_8.position_8[i32(2)] = output_8.position_8[i32(2)] * 0.99949997663497925f;\r
    return output_8;\r
}\r
\r
fn gridLines_0( coord_2 : vec2<f32>,  derivative_0 : vec2<f32>) -> f32\r
{\r
    var _S253 : vec2<f32> = vec2<f32>(0.5f);\r
    var _S254 : vec2<f32> = abs(fract(coord_2 - _S253) - _S253) / derivative_0;\r
    return (1.0f - min(min(_S254.x, _S254.y), 1.0f)) * (1.0f - smoothstep(0.039999999105930328f, 0.2199999988079071f, max(derivative_0.x, derivative_0.y)));\r
}\r
\r
fn gridColor_0( coord_3 : vec2<f32>,  width_0 : vec2<f32>,  plane_1 : f32) -> vec4<f32>\r
{\r
    var _S255 : vec2<f32> = vec2<f32>(10.0f);\r
    const color_5 : vec3<f32> = vec3<f32>(0.2199999988079071f, 0.2199999988079071f, 0.2199999988079071f);\r
    var _S256 : f32 = max(gridLines_0(coord_3, width_0) * 0.34999999403953552f, gridLines_0(coord_3 / _S255, width_0 / _S255) * 0.75f);\r
    var _S257 : f32 = 1.0f - min(abs(coord_3.y) / width_0.y, 1.0f);\r
    var _S258 : f32 = 1.0f - min(abs(coord_3.x) / width_0.x, 1.0f);\r
    const _S259 : vec3<f32> = vec3<f32>(0.10000000149011612f, 0.25f, 0.85000002384185791f);\r
    var _S260 : vec3<f32>;\r
    if((plane_1 > 0.5f))\r
    {\r
        _S260 = vec3<f32>(0.15000000596046448f, 0.64999997615814209f, 0.15000000596046448f);\r
    }\r
    else\r
    {\r
        _S260 = _S259;\r
    }\r
    var _S261 : vec3<f32>;\r
    if((plane_1 > 1.5f))\r
    {\r
        _S261 = _S259;\r
    }\r
    else\r
    {\r
        _S261 = vec3<f32>(0.80000001192092896f, 0.11999999731779099f, 0.10000000149011612f);\r
    }\r
    return vec4<f32>(mix(mix(color_5, _S260, vec3<f32>(_S258)), _S261, vec3<f32>(_S257)), max(_S256, max(_S257, _S258)));\r
}\r
\r
struct pixelOutput_6\r
{\r
    @location(0) output_9 : vec4<f32>,\r
};\r
\r
struct pixelInput_3\r
{\r
    @location(0) coord_4 : vec2<f32>,\r
};\r
\r
@fragment\r
fn gridFragment( _S262 : pixelInput_3, @builtin(position) position_9 : vec4<f32>) -> pixelOutput_6\r
{\r
    var _S263 : pixelOutput_6 = pixelOutput_6( gridColor_0(_S262.coord_4, (fwidth((_S262.coord_4))), frame_0.grid_0.x) );\r
    return _S263;\r
}\r
\r
struct EffectVaryings_0\r
{\r
    @builtin(position) position_10 : vec4<f32>,\r
    @location(0) uv_5 : vec2<f32>,\r
    @location(1) color_6 : vec4<f32>,\r
    @interpolate(flat) @location(2) mode_0 : f32,\r
    @location(3) world_6 : vec3<f32>,\r
};\r
\r
struct vertexInput_0\r
{\r
    @location(0) place_0 : vec4<f32>,\r
    @location(1) uv_6 : vec2<f32>,\r
    @location(2) color_7 : vec4<f32>,\r
};\r
\r
@vertex\r
fn effectVertex( _S264 : vertexInput_0) -> EffectVaryings_0\r
{\r
    var output_10 : EffectVaryings_0;\r
    output_10.position_10 = transformPoint_3(_S264.place_0.xyz);\r
    output_10.uv_5 = _S264.uv_6;\r
    output_10.color_6 = _S264.color_7;\r
    output_10.mode_0 = _S264.place_0.w;\r
    return output_10;\r
}\r
\r
fn effectColor_0( color_8 : vec4<f32>,  clamped_0 : vec4<f32>,  repeated_0 : vec4<f32>,  uv_7 : vec2<f32>,  mode_1 : f32) -> vec4<f32>\r
{\r
    var result_2 : vec4<f32>;\r
    var _S265 : vec4<f32>;\r
    if((mode_1 > 1.5f))\r
    {\r
        _S265 = repeated_0;\r
    }\r
    else\r
    {\r
        _S265 = clamped_0;\r
    }\r
    result_2 = color_8 * _S265;\r
    if((((((mode_1)) % ((2.0f)))) > 0.5f))\r
    {\r
        var _S266 : vec2<f32> = uv_7 * vec2<f32>(2.0f) - vec2<f32>(1.0f);\r
        var _S267 : f32 = saturate(1.0f - dot(_S266, _S266));\r
        result_2[i32(3)] = result_2[i32(3)] * (_S267 * _S267);\r
    }\r
    return result_2;\r
}\r
\r
struct pixelOutput_7\r
{\r
    @location(0) output_11 : vec4<f32>,\r
};\r
\r
struct pixelInput_4\r
{\r
    @location(0) uv_8 : vec2<f32>,\r
    @location(1) color_9 : vec4<f32>,\r
    @interpolate(flat) @location(2) mode_2 : f32,\r
    @location(3) world_7 : vec3<f32>,\r
};\r
\r
@fragment\r
fn effectFragment( _S268 : pixelInput_4, @builtin(position) position_11 : vec4<f32>) -> pixelOutput_7\r
{\r
    var _S269 : vec4<f32> = effectColor_0(_S268.color_9, (textureSample((baseColorTexture_0), (linearClamp_0), (_S268.uv_8))), (textureSample((baseColorTexture_0), (linearRepeat_0), (_S268.uv_8))), _S268.uv_8, _S268.mode_2);\r
    var _S270 : f32 = _S269.w;\r
    if((_S270 < 0.0020000000949949026f))\r
    {\r
        discard;\r
    }\r
    var _S271 : pixelOutput_7 = pixelOutput_7( vec4<f32>(_S269.xyz * vec3<f32>(frame_0.eye_0.w), _S270) );\r
    return _S271;\r
}\r
\r
fn clusterTouches_0( _S272 : ptr<function, GpuLight_std430_0>,  _S273 : u32) -> bool\r
{\r
    var _S274 : u32 = _S273 % u32(16);\r
    var _S275 : u32 = _S273 / u32(16) % u32(9);\r
    var _S276 : u32 = _S273 / u32(144);\r
    var _S277 : bool = orthographic_0();\r
    var _S278 : f32 = frame_0.clusterDepth_0.w;\r
    var _S279 : f32 = frame_0.clusterDepth_0.z;\r
    var _S280 : f32 = (f32(_S276) - _S278) / _S279;\r
    var _S281 : f32 = (f32(_S276 + u32(1)) - _S278) / _S279;\r
    var reach_0 : f32;\r
    if(_S277)\r
    {\r
        reach_0 = _S280;\r
    }\r
    else\r
    {\r
        reach_0 = exp(_S280);\r
    }\r
    var _S282 : f32;\r
    if(_S277)\r
    {\r
        _S282 = _S281;\r
    }\r
    else\r
    {\r
        _S282 = exp(_S281);\r
    }\r
    var _S283 : f32 = -1.0f + 2.0f * f32(_S274) / 16.0f;\r
    var _S284 : f32 = -1.0f + 2.0f * f32(_S274 + u32(1)) / 16.0f;\r
    var _S285 : f32 = 1.0f - 2.0f * f32(_S275 + u32(1)) / 9.0f;\r
    var _S286 : f32 = 1.0f - 2.0f * f32(_S275) / 9.0f;\r
    var _S287 : vec3<f32> = vec3<f32>(-1.00000001504746622e+30f);\r
    var lo_0 : vec3<f32> = vec3<f32>(1.00000001504746622e+30f);\r
    var hi_0 : vec3<f32> = _S287;\r
    var i_2 : i32 = i32(0);\r
    loop\r
    {\r
        if((i_2 < i32(8)))\r
        {\r
        }\r
        else\r
        {\r
            break;\r
        }\r
        var _S288 : f32;\r
        if(((i_2 & (i32(4)))) != i32(0))\r
        {\r
            _S288 = _S282;\r
        }\r
        else\r
        {\r
            _S288 = reach_0;\r
        }\r
        var _S289 : f32;\r
        if(((i_2 & (i32(1)))) != i32(0))\r
        {\r
            _S289 = _S284;\r
        }\r
        else\r
        {\r
            _S289 = _S283;\r
        }\r
        var _S290 : f32;\r
        if(((i_2 & (i32(2)))) != i32(0))\r
        {\r
            _S290 = _S286;\r
        }\r
        else\r
        {\r
            _S290 = _S285;\r
        }\r
        var _S291 : f32;\r
        if(_S277)\r
        {\r
            _S291 = 1.0f;\r
        }\r
        else\r
        {\r
            _S291 = _S288;\r
        }\r
        var _S292 : vec3<f32> = vec3<f32>(_S289 * _S291 * frame_0.projection_0.x, _S290 * _S291 * frame_0.projection_0.y, - _S288);\r
        var _S293 : vec3<f32> = min(lo_0, _S292);\r
        var _S294 : vec3<f32> = max(hi_0, _S292);\r
        var i_3 : i32 = i_2 + i32(1);\r
        lo_0 = _S293;\r
        hi_0 = _S294;\r
        i_2 = i_3;\r
    }\r
    var _S295 : vec3<f32> = transformPoint_1((*_S272).positionRange_0.xyz).xyz;\r
    var _S296 : vec3<f32> = _S295 - clamp(_S295, lo_0, hi_0);\r
    var reach_1 : f32 = (*_S272).positionRange_0.w;\r
    if(u32((*_S272).directionType_0.w) == u32(3))\r
    {\r
        reach_0 = reach_1 + (length((*_S272).spot_0.xyz) + (*_S272).spot_0.w);\r
    }\r
    else\r
    {\r
        reach_0 = reach_1;\r
    }\r
    return ((dot(_S296, _S296)) <= (reach_0 * reach_0));\r
}\r
\r
@compute\r
@workgroup_size(64, 1, 1)\r
fn buildClusters(@builtin(global_invocation_id) id_4 : vec3<u32>)\r
{\r
    var _S297 : u32 = id_4.x;\r
    if((_S297 >= u32(3456)))\r
    {\r
        return;\r
    }\r
    var i_4 : u32 = frame_0.counts_0.x;\r
    var count_1 : u32 = u32(0);\r
    loop\r
    {\r
        var _S298 : bool;\r
        if((i_4 < (frame_0.counts_0.y)))\r
        {\r
            _S298 = (count_1 < u32(63));\r
        }\r
        else\r
        {\r
            _S298 = false;\r
        }\r
        if(_S298)\r
        {\r
        }\r
        else\r
        {\r
            break;\r
        }\r
        var _S299 : GpuLight_std430_0 = lights_0[i_4];\r
        var _S300 : bool = clusterTouches_0(&(_S299), _S297);\r
        if(_S300)\r
        {\r
            var _S301 : u32 = count_1 + u32(1);\r
            clusterOutput_0[_S297 * u32(64) + u32(1) + count_1] = i_4;\r
            count_1 = _S301;\r
        }\r
        i_4 = i_4 + u32(1);\r
    }\r
    clusterOutput_0[_S297 * u32(64)] = count_1;\r
    return;\r
}\r
\r
`;export{e as default};