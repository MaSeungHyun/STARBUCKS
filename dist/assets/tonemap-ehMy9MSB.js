var e=`@binding(0) @group(0) var hdrImage_0 : texture_2d<f32>;\r
\r
struct Grade_std140_0\r
{\r
    @align(16) balance_0 : vec4<f32>,\r
    @align(16) lens_0 : vec4<f32>,\r
    @align(16) look_0 : vec4<f32>,\r
};\r
\r
struct PostParams_std140_0\r
{\r
    @align(16) sourceSize_0 : vec2<u32>,\r
    @align(8) lowSize_0 : vec2<u32>,\r
    @align(16) targetSize_0 : vec2<u32>,\r
    @align(8) strength_0 : f32,\r
    @align(4) mode_0 : f32,\r
    @align(16) outline_0 : vec4<f32>,\r
    @align(16) grade_0 : Grade_std140_0,\r
};\r
\r
@binding(2) @group(0) var<uniform> params_0 : PostParams_std140_0;\r
@binding(1) @group(0) var lowImage_0 : texture_2d<f32>;\r
\r
struct vertexOutput_0\r
{\r
    @builtin(position) output_0 : vec4<f32>,\r
};\r
\r
@vertex\r
fn fullscreenVertex(@builtin(vertex_index) id_0 : u32) -> vertexOutput_0\r
{\r
    var _S1 : f32;\r
    if(id_0 == u32(1))\r
    {\r
        _S1 = 3.0f;\r
    }\r
    else\r
    {\r
        _S1 = -1.0f;\r
    }\r
    var _S2 : f32;\r
    if(id_0 == u32(2))\r
    {\r
        _S2 = 3.0f;\r
    }\r
    else\r
    {\r
        _S2 = -1.0f;\r
    }\r
    var _S3 : vertexOutput_0 = vertexOutput_0( vec4<f32>(_S1, _S2, 0.0f, 1.0f) );\r
    return _S3;\r
}\r
\r
fn gradeShift_0( g_0 : ptr<function, Grade_std140_0>,  place_0 : vec2<f32>,  size_0 : vec2<f32>) -> vec2<f32>\r
{\r
    return place_0 * vec2<f32>(dot(place_0, place_0)) * vec2<f32>((*g_0).lens_0.z) * vec2<f32>(0.0060000000521540642f) * size_0;\r
}\r
\r
fn bloomSample_0( low_0 : texture_2d<f32>,  pixel_0 : vec2<i32>,  lowSize_1 : vec2<i32>,  size_1 : vec2<i32>) -> vec3<f32>\r
{\r
    var _S4 : vec2<f32> = vec2<f32>(0.5f);\r
    var _S5 : vec2<f32> = (vec2<f32>(pixel_0) + _S4) * vec2<f32>(lowSize_1) / vec2<f32>(size_1) - _S4;\r
    var _S6 : vec2<f32> = floor(_S5);\r
    var _S7 : vec2<f32> = _S5 - _S6;\r
    var _S8 : vec2<i32> = vec2<i32>(_S6);\r
    var _S9 : vec2<i32> = vec2<i32>(i32(0));\r
    var _S10 : vec2<i32> = vec2<i32>(i32(1));\r
    var _S11 : vec2<i32> = lowSize_1 - _S10;\r
    var _S12 : vec2<i32> = clamp(_S8, _S9, _S11);\r
    var _S13 : vec2<i32> = clamp(_S8 + _S10, _S9, _S11);\r
    var _S14 : i32 = _S12.x;\r
    var _S15 : i32 = _S12.y;\r
    var _S16 : vec3<i32> = vec3<i32>(_S14, _S15, i32(0));\r
    var _S17 : i32 = _S13.x;\r
    var _S18 : vec3<i32> = vec3<i32>(_S17, _S15, i32(0));\r
    var _S19 : vec3<f32> = vec3<f32>(_S7.x);\r
    var _S20 : i32 = _S13.y;\r
    var _S21 : vec3<i32> = vec3<i32>(_S14, _S20, i32(0));\r
    var _S22 : vec3<i32> = vec3<i32>(_S17, _S20, i32(0));\r
    return mix(mix((textureLoad((low_0), ((_S16)).xy, ((_S16)).z)).xyz, (textureLoad((low_0), ((_S18)).xy, ((_S18)).z)).xyz, _S19), mix((textureLoad((low_0), ((_S21)).xy, ((_S21)).z)).xyz, (textureLoad((low_0), ((_S22)).xy, ((_S22)).z)).xyz, _S19), vec3<f32>(_S7.y));\r
}\r
\r
fn bloomApply_0( hdr_0 : vec3<f32>,  bloom_0 : vec3<f32>,  strength_1 : f32) -> vec3<f32>\r
{\r
    return mix(hdr_0, bloom_0, vec3<f32>(strength_1));\r
}\r
\r
fn toneMapAces_0( color_0 : vec3<f32>) -> vec3<f32>\r
{\r
    return saturate(color_0 * (vec3<f32>(2.5099999904632568f) * color_0 + vec3<f32>(0.029999999329447746f)) / (color_0 * (vec3<f32>(2.4300000667572021f) * color_0 + vec3<f32>(0.5899999737739563f)) + vec3<f32>(0.14000000059604645f)));\r
}\r
\r
fn toneMapNeutral_0( color_1 : vec3<f32>) -> vec3<f32>\r
{\r
    var _S23 : f32 = min(color_1.x, min(color_1.y, color_1.z));\r
    var _S24 : f32;\r
    if((_S23 < 0.079999998211860657f))\r
    {\r
        _S24 = _S23 - 6.25f * _S23 * _S23;\r
    }\r
    else\r
    {\r
        _S24 = 0.039999999105930328f;\r
    }\r
    var _S25 : vec3<f32> = color_1 - vec3<f32>(_S24);\r
    var _S26 : f32 = max(_S25.x, max(_S25.y, _S25.z));\r
    if((_S26 < 0.75999999046325684f))\r
    {\r
        return _S25;\r
    }\r
    var _S27 : f32 = 1.0f - 0.057600002735853195f / (_S26 + 0.24000000953674316f - 0.75999999046325684f);\r
    return mix(_S25 * vec3<f32>((_S27 / _S26)), vec3<f32>(_S27), vec3<f32>((1.0f - 1.0f / (0.15000000596046448f * (_S26 - _S27) + 1.0f))));\r
}\r
\r
fn toneMap_0( color_2 : vec3<f32>,  mode_1 : f32) -> vec3<f32>\r
{\r
    if((mode_1 > 1.5f))\r
    {\r
        return toneMapAces_0(color_2);\r
    }\r
    if((mode_1 > 0.5f))\r
    {\r
        return color_2;\r
    }\r
    return toneMapNeutral_0(color_2);\r
}\r
\r
fn gradeLuminance_0( color_3 : vec3<f32>) -> f32\r
{\r
    return dot(color_3, vec3<f32>(0.2125999927520752f, 0.71520000696182251f, 0.072200000286102295f));\r
}\r
\r
fn gradeColor_0( g_1 : ptr<function, Grade_std140_0>,  input_0 : vec3<f32>,  place_1 : vec2<f32>) -> vec3<f32>\r
{\r
    var _S28 : vec3<f32> = vec3<f32>(0.0f);\r
    var _S29 : vec3<f32> = max(input_0 * (*g_1).balance_0.xyz, _S28);\r
    var _S30 : f32 = (*g_1).balance_0.w;\r
    var color_4 : vec3<f32>;\r
    if(_S30 != 1.0f)\r
    {\r
        var _S31 : vec3<f32> = vec3<f32>(0.18000000715255737f);\r
        color_4 = _S31 * pow(_S29 / _S31, vec3<f32>(_S30));\r
    }\r
    else\r
    {\r
        color_4 = _S29;\r
    }\r
    var _S32 : vec3<f32> = max(mix(vec3<f32>(gradeLuminance_0(color_4)), color_4, vec3<f32>((*g_1).look_0.x)), _S28);\r
    var _S33 : vec4<f32> = (*g_1).lens_0;\r
    var _S34 : f32 = (*g_1).lens_0.x;\r
    if((_S34 > 0.0f))\r
    {\r
        var _S35 : f32 = _S33.y;\r
        color_4 = _S32 * vec3<f32>((1.0f - smoothstep(1.0f - _S35, 1.0f + _S35 * 0.25f, length(place_1) / 1.4141999483108521f + 0.15000000596046448f) * _S34));\r
    }\r
    else\r
    {\r
        color_4 = _S32;\r
    }\r
    return color_4;\r
}\r
\r
fn gradeGrain_0( g_2 : ptr<function, Grade_std140_0>,  color_5 : vec3<f32>,  pixel_1 : vec2<f32>) -> vec3<f32>\r
{\r
    var _S36 : f32 = (*g_2).lens_0.w;\r
    if((_S36 <= 0.0f))\r
    {\r
        return color_5;\r
    }\r
    var _S37 : f32 = pixel_1.x;\r
    var _S38 : vec3<f32> = fract(vec3<f32>(_S37, pixel_1.y, _S37) * vec3<f32>(0.1031000018119812f) + vec3<f32>((*g_2).look_0.y));\r
    var _S39 : vec3<f32> = _S38 + vec3<f32>(dot(_S38, _S38.yzx + vec3<f32>(33.330001831054688f)));\r
    var _S40 : vec3<f32> = vec3<f32>(0.0f);\r
    var _S41 : vec3<f32> = max(sqrt(max(color_5, _S40)) + vec3<f32>(((fract((_S39.x + _S39.y) * _S39.z) - 0.5f) * _S36 * 0.20000000298023224f)), _S40);\r
    return _S41 * _S41;\r
}\r
\r
struct pixelOutput_0\r
{\r
    @location(0) output_1 : vec4<f32>,\r
};\r
\r
@fragment\r
fn toneMapFragment(@builtin(position) position_0 : vec4<f32>) -> pixelOutput_0\r
{\r
    var _S42 : vec2<f32> = position_0.xy;\r
    var _S43 : vec2<i32> = vec2<i32>(_S42);\r
    var _S44 : vec3<i32> = vec3<i32>(_S43, i32(0));\r
    var _S45 : vec4<f32> = (textureLoad((hdrImage_0), ((_S44)).xy, ((_S44)).z));\r
    var color_6 : vec3<f32> = _S45.xyz;\r
    var _S46 : Grade_std140_0 = params_0.grade_0;\r
    var _S47 : bool = ((_S46.look_0.z) > 0.5f);\r
    var _S48 : vec2<f32> = vec2<f32>(params_0.targetSize_0);\r
    var _S49 : vec2<f32> = _S42 / _S48 * vec2<f32>(2.0f) - vec2<f32>(1.0f);\r
    var _S50 : bool;\r
    if(_S47)\r
    {\r
        _S50 = ((_S46.lens_0.z) > 0.0f);\r
    }\r
    else\r
    {\r
        _S50 = false;\r
    }\r
    if(_S50)\r
    {\r
        var _S51 : vec2<f32> = gradeShift_0(&(_S46), _S49, _S48);\r
        var _S52 : vec2<i32> = vec2<i32>(round(_S51));\r
        var _S53 : vec2<i32> = vec2<i32>(params_0.targetSize_0) - vec2<i32>(i32(1));\r
        var _S54 : vec2<i32> = vec2<i32>(i32(0));\r
        var _S55 : vec3<i32> = vec3<i32>(clamp(_S43 + _S52, _S54, _S53), i32(0));\r
        color_6[i32(0)] = (textureLoad((hdrImage_0), ((_S55)).xy, ((_S55)).z)).x;\r
        var _S56 : vec3<i32> = vec3<i32>(clamp(_S43 - _S52, _S54, _S53), i32(0));\r
        color_6[i32(2)] = (textureLoad((hdrImage_0), ((_S56)).xy, ((_S56)).z)).z;\r
    }\r
    if(((params_0.strength_0) > 0.0f))\r
    {\r
        color_6 = bloomApply_0(color_6, bloomSample_0(lowImage_0, _S43, vec2<i32>(params_0.lowSize_0), vec2<i32>(params_0.targetSize_0)), params_0.strength_0);\r
    }\r
    if(!_S47)\r
    {\r
        var _S57 : pixelOutput_0 = pixelOutput_0( vec4<f32>(toneMap_0(color_6, params_0.mode_0), _S45.w) );\r
        return _S57;\r
    }\r
    var _S58 : vec3<f32> = gradeColor_0(&(_S46), color_6, _S49);\r
    var _S59 : vec3<f32> = gradeGrain_0(&(_S46), toneMap_0(_S58, params_0.mode_0), _S42);\r
    var _S60 : pixelOutput_0 = pixelOutput_0( vec4<f32>(_S59, _S45.w) );\r
    return _S60;\r
}\r
\r
fn outlineCoverage_0( mask_0 : texture_2d<f32>,  pixel_2 : vec2<i32>,  size_2 : vec2<i32>) -> f32\r
{\r
    var _S61 : vec3<i32> = vec3<i32>(pixel_2, i32(0));\r
    if((((textureLoad((mask_0), ((_S61)).xy, ((_S61)).z)).x) > 0.5f))\r
    {\r
        return 0.0f;\r
    }\r
    var found_0 : f32 = 0.0f;\r
    var y_0 : i32 = i32(-2);\r
    loop\r
    {\r
        if((y_0 <= i32(2)))\r
        {\r
        }\r
        else\r
        {\r
            break;\r
        }\r
        var found_1 : f32 = found_0;\r
        var x_0 : i32 = i32(-2);\r
        loop\r
        {\r
            if((x_0 <= i32(2)))\r
            {\r
            }\r
            else\r
            {\r
                break;\r
            }\r
            if(((x_0 * x_0 + y_0 * y_0) > i32(5)))\r
            {\r
                x_0 = x_0 + i32(1);\r
                continue;\r
            }\r
            var _S62 : vec3<i32> = vec3<i32>(clamp(pixel_2 + vec2<i32>(x_0, y_0), vec2<i32>(i32(0), i32(0)), size_2 - vec2<i32>(i32(1))), i32(0));\r
            found_1 = max(found_1, (textureLoad((mask_0), ((_S62)).xy, ((_S62)).z)).x);\r
            x_0 = x_0 + i32(1);\r
        }\r
        var y_1 : i32 = y_0 + i32(1);\r
        found_0 = found_1;\r
        y_0 = y_1;\r
    }\r
    if((found_0 > 0.5f))\r
    {\r
        found_0 = 1.0f;\r
    }\r
    else\r
    {\r
        found_0 = 0.0f;\r
    }\r
    return found_0;\r
}\r
\r
struct pixelOutput_1\r
{\r
    @location(0) output_2 : vec4<f32>,\r
};\r
\r
@fragment\r
fn outlineFragment(@builtin(position) position_1 : vec4<f32>) -> pixelOutput_1\r
{\r
    var _S63 : f32 = outlineCoverage_0(hdrImage_0, vec2<i32>(position_1.xy), vec2<i32>(params_0.targetSize_0));\r
    if((_S63 <= 0.0f))\r
    {\r
        discard;\r
    }\r
    var _S64 : pixelOutput_1 = pixelOutput_1( vec4<f32>(params_0.outline_0.xyz, params_0.outline_0.w * _S63) );\r
    return _S64;\r
}\r
\r
struct OverlayVaryings_0\r
{\r
    @builtin(position) position_2 : vec4<f32>,\r
    @location(0) color_7 : vec4<f32>,\r
};\r
\r
struct vertexInput_0\r
{\r
    @location(0) position_3 : vec4<f32>,\r
    @location(1) color_8 : vec4<f32>,\r
};\r
\r
@vertex\r
fn overlayVertex( _S65 : vertexInput_0) -> OverlayVaryings_0\r
{\r
    var output_3 : OverlayVaryings_0;\r
    output_3.position_2 = _S65.position_3;\r
    output_3.color_7 = _S65.color_8;\r
    return output_3;\r
}\r
\r
struct pixelOutput_2\r
{\r
    @location(0) output_4 : vec4<f32>,\r
};\r
\r
struct pixelInput_0\r
{\r
    @location(0) color_9 : vec4<f32>,\r
};\r
\r
@fragment\r
fn overlayFragment( _S66 : pixelInput_0, @builtin(position) position_4 : vec4<f32>) -> pixelOutput_2\r
{\r
    var _S67 : f32 = _S66.color_9.w;\r
    var _S68 : pixelOutput_2 = pixelOutput_2( vec4<f32>(_S66.color_9.xyz * vec3<f32>(_S67), _S67) );\r
    return _S68;\r
}\r
\r
struct pixelOutput_3\r
{\r
    @location(0) output_5 : vec4<f32>,\r
};\r
\r
@fragment\r
fn overlayComposeFragment(@builtin(position) position_5 : vec4<f32>) -> pixelOutput_3\r
{\r
    var _S69 : vec3<i32> = vec3<i32>(vec2<i32>(position_5.xy), i32(0));\r
    var _S70 : pixelOutput_3 = pixelOutput_3( (textureLoad((hdrImage_0), ((_S69)).xy, ((_S69)).z)) );\r
    return _S70;\r
}\r
\r
fn bloomDown_0( source_0 : texture_2d<f32>,  pixel_3 : vec2<i32>,  sourceSize_1 : vec2<i32>) -> vec3<f32>\r
{\r
    var _S71 : vec3<f32> = vec3<f32>(0.0f);\r
    var y_2 : i32 = i32(0);\r
    var sum_0 : vec3<f32> = _S71;\r
    loop\r
    {\r
        if((y_2 < i32(4)))\r
        {\r
        }\r
        else\r
        {\r
            break;\r
        }\r
        var x_1 : i32 = i32(0);\r
        loop\r
        {\r
            if((x_1 < i32(4)))\r
            {\r
            }\r
            else\r
            {\r
                break;\r
            }\r
            var _S72 : bool;\r
            if(x_1 == i32(0))\r
            {\r
                _S72 = true;\r
            }\r
            else\r
            {\r
                _S72 = x_1 == i32(3);\r
            }\r
            var _S73 : f32;\r
            if(_S72)\r
            {\r
                _S73 = 1.0f;\r
            }\r
            else\r
            {\r
                _S73 = 3.0f;\r
            }\r
            var _S74 : bool;\r
            if(y_2 == i32(0))\r
            {\r
                _S74 = true;\r
            }\r
            else\r
            {\r
                _S74 = y_2 == i32(3);\r
            }\r
            var _S75 : f32;\r
            if(_S74)\r
            {\r
                _S75 = 1.0f;\r
            }\r
            else\r
            {\r
                _S75 = 3.0f;\r
            }\r
            var _S76 : vec3<i32> = vec3<i32>(clamp(pixel_3 * vec2<i32>(i32(2)) + vec2<i32>(x_1 - i32(1), y_2 - i32(1)), vec2<i32>(i32(0)), sourceSize_1 - vec2<i32>(i32(1))), i32(0));\r
            var sum_1 : vec3<f32> = sum_0 + (textureLoad((source_0), ((_S76)).xy, ((_S76)).z)).xyz * vec3<f32>((_S73 * _S75));\r
            x_1 = x_1 + i32(1);\r
            sum_0 = sum_1;\r
        }\r
        y_2 = y_2 + i32(1);\r
    }\r
    return sum_0 / vec3<f32>(64.0f);\r
}\r
\r
struct pixelOutput_4\r
{\r
    @location(0) output_6 : vec4<f32>,\r
};\r
\r
@fragment\r
fn bloomDownFragment(@builtin(position) position_6 : vec4<f32>) -> pixelOutput_4\r
{\r
    var _S77 : pixelOutput_4 = pixelOutput_4( vec4<f32>(bloomDown_0(hdrImage_0, vec2<i32>(position_6.xy), vec2<i32>(params_0.sourceSize_0)), 1.0f) );\r
    return _S77;\r
}\r
\r
fn bloomUp_0( down_0 : vec3<f32>,  lower_0 : vec3<f32>) -> vec3<f32>\r
{\r
    return mix(down_0, lower_0, vec3<f32>(0.60000002384185791f));\r
}\r
\r
struct pixelOutput_5\r
{\r
    @location(0) output_7 : vec4<f32>,\r
};\r
\r
@fragment\r
fn bloomUpFragment(@builtin(position) position_7 : vec4<f32>) -> pixelOutput_5\r
{\r
    var _S78 : vec2<i32> = vec2<i32>(position_7.xy);\r
    var _S79 : vec3<i32> = vec3<i32>(_S78, i32(0));\r
    var _S80 : pixelOutput_5 = pixelOutput_5( vec4<f32>(bloomUp_0((textureLoad((hdrImage_0), ((_S79)).xy, ((_S79)).z)).xyz, bloomSample_0(lowImage_0, _S78, vec2<i32>(params_0.lowSize_0), vec2<i32>(params_0.targetSize_0))), 1.0f) );\r
    return _S80;\r
}\r
\r
`;export{e as default};