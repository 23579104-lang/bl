/**
 * 国密算法实现
 * SM2: 非对称加密（基于椭圆曲线）
 * SM3: 密码杂凑算法（哈希）
 * SM4: 对称加密（分组密码）
 */

// SM3 杂凑算法实现
export function SM3(data) {
  const msg = typeof data === 'string' ? stringToBytes(data) : new Uint8Array(data);
  const msgLen = msg.length;
  
  // 填充
  const padding = [];
  padding.push(0x80);
  
  let msgLenBit = msgLen * 8;
  let k = (448 - (msgLenBit + 65) % 512 + 512) % 512;
  k = (k + 512) % 512;
  
  for (let i = 0; i < k / 8; i++) {
    padding.push(0x00);
  }
  
  // 添加消息长度
  for (let i = 7; i >= 0; i--) {
    padding.push((msgLenBit >> (i * 8)) & 0xff);
  }
  
  const paddedMsg = new Uint8Array(msgLen + padding.length);
  paddedMsg.set(msg);
  paddedMsg.set(padding, msgLen);
  
  // 初始化IV
  const IV = [
    0x7380166f, 0x4914b2b9, 0x172442d7, 0xda8a0600,
    0xa96f30bc, 0x163138aa, 0xe38dee4d, 0xb0fb0e4e
  ];
  
  // 循环压缩
  const n = paddedMsg.length / 64;
  let V = [...IV];
  
  for (let i = 0; i < n; i++) {
    const W = [];
    const M = paddedMsg.slice(i * 64, (i + 1) * 64);
    
    // 消息扩展
    for (let j = 0; j < 16; j++) {
      W[j] = (M[j * 4] << 24) | (M[j * 4 + 1] << 16) | (M[j * 4 + 2] << 8) | M[j * 4 + 3];
    }
    
    for (let j = 16; j < 68; j++) {
      W[j] = T_J(1, W[j - 16] ^ W[j - 9] ^ rotl(W[j - 3], 15) ^ W[j - 13] ^ rotl(W[j - 16], 7));
    }
    
    const W1 = [];
    for (let j = 0; j < 64; j++) {
      W1[j] = W[j] ^ W[j + 4];
    }
    
    // 压缩函数
    let A = V[0], B = V[1], C = V[2], D = V[3];
    let E = V[4], F = V[5], G = V[6], H = V[7];
    
    for (let j = 0; j < 64; j++) {
      const SS1 = rotl((rotl(A, 12) + E + T(j)) % MOD, 7);
      const SS2 = SS1 ^ rotl(A, 12);
      const TT1 = (FF(A, B, C, j) + D + SS2 + W1[j]) % MOD;
      const TT2 = (GG(E, F, G, j) + H + SS1 + W[j]) % MOD;
      D = C;
      C = rotl(B, 9);
      B = A;
      A = TT1;
      H = G;
      G = rotl(F, 19);
      F = E;
      E = P0(TT2);
    }
    
    V[0] ^= A;
    V[1] ^= B;
    V[2] ^= C;
    V[3] ^= D;
    V[4] ^= E;
    V[5] ^= F;
    V[6] ^= G;
    V[7] ^= H;
  }
  
  // 输出哈希值
  const result = new Uint8Array(32);
  for (let i = 0; i < 8; i++) {
    result[i * 4] = (V[i] >> 24) & 0xff;
    result[i * 4 + 1] = (V[i] >> 16) & 0xff;
    result[i * 4 + 2] = (V[i] >> 8) & 0xff;
    result[i * 4 + 3] = V[i] & 0xff;
  }
  
  return bytesToHex(result);
}

// SM4 分组密码实现
export class SM4 {
  constructor(key) {
    if (key.length !== 16) {
      throw new Error('SM4 key must be 16 bytes');
    }
    this.key = stringToBytes(key);
    this.roundKeys = this.keyExpansion(this.key);
  }
  
  // 字节数组转十六进制字符串
  static bytesToHex(arr) {
    return Array.from(arr).map(x => x.toString(16).padStart(2, '0')).join('');
  }
  
  // S盒变换
  sBox(idx) {
    const SBOX = [
      0xd6, 0x90, 0xe9, 0xfe, 0xcc, 0xe1, 0x3d, 0xb7, 0x16, 0xb6, 0x14, 0xc2, 0x28, 0xfb, 0x2c, 0x05,
      0x2b, 0x67, 0x9a, 0x76, 0x2a, 0xbe, 0x04, 0xc3, 0xaa, 0x44, 0x13, 0x26, 0x49, 0x86, 0x06, 0x99,
      0x9c, 0x42, 0x50, 0xf4, 0x91, 0xef, 0x98, 0x7a, 0x33, 0x54, 0x0b, 0x43, 0xed, 0xcf, 0xac, 0x62,
      0xe4, 0xb3, 0x1c, 0xa9, 0xc9, 0x08, 0xe8, 0x95, 0x80, 0xdf, 0x94, 0xfa, 0x75, 0x8f, 0x3f, 0xa6,
      0x47, 0x07, 0xa7, 0xfc, 0xf3, 0x73, 0x17, 0xba, 0x83, 0x59, 0x8c, 0xbc, 0xbd, 0x3a, 0x61, 0x38,
      0x35, 0x96, 0x11, 0x8a, 0x06, 0x21, 0xd0, 0x5c, 0x94, 0x09, 0xc9, 0x7d, 0xfa, 0x48, 0x8d, 0x97,
      0x2e, 0x0c, 0xa2, 0x1a, 0xe7, 0x24, 0x56, 0x3b, 0x53, 0xd4, 0x30, 0x82, 0x5a, 0xe2, 0x99, 0x89,
      0x5b, 0x19, 0x78, 0xae, 0x1f, 0x5d, 0x57, 0x88, 0x3c, 0x4b, 0x39, 0x04, 0x9e, 0x85, 0x67, 0xbc,
      0x9d, 0x6f, 0xa5, 0xc6, 0x09, 0x79, 0x0b, 0x6a, 0x55, 0x27, 0xc8, 0xeb, 0xee, 0x51, 0x8b, 0xd6,
      0x70, 0x3e, 0x5e, 0x0e, 0xb1, 0x15, 0x0a, 0x23, 0x25, 0xaf, 0x02, 0xe1, 0x5f, 0x45, 0x8f, 0x81,
      0x4f, 0xe5, 0xc7, 0x89, 0x68, 0x2d, 0x06, 0xfe, 0x46, 0x60, 0xec, 0xb0, 0xd9, 0x66, 0x28, 0xd5,
      0x40, 0x4c, 0x2f, 0x4a, 0xde, 0xa3, 0x58, 0x85, 0xa4, 0x1b, 0x7b, 0x93, 0x22, 0x71, 0xf9, 0xdc,
      0x31, 0x0d, 0xb9, 0x86, 0xc1, 0x1d, 0x9e, 0xe6, 0xa8, 0xc4, 0xf5, 0x7c, 0xca, 0x52, 0x1e, 0x8e,
      0xb2, 0x69, 0x4d, 0x44, 0x12, 0x7e, 0x6b, 0xaa, 0x98, 0xf2, 0xcd, 0xc5, 0x08, 0xdf, 0x6c, 0xd2,
      0x65, 0x84, 0x51, 0xf7, 0x01, 0x00, 0x18, 0xd8, 0xad, 0xf0, 0x33, 0x90, 0x69, 0x97, 0x53, 0x87,
      0x24, 0x41, 0x43, 0x4e, 0x50, 0x9a, 0x11, 0x5a, 0xb4, 0xea, 0xb7, 0xda, 0x03, 0x5d, 0x83, 0xf8
    ];
    return SBOX[idx] || 0;
  }
  
  // 密钥扩展
  keyExpansion(key) {
    const roundKeys = [];
    const MK = [
      (key[0] << 24) | (key[1] << 16) | (key[2] << 8) | key[3],
      (key[4] << 24) | (key[5] << 16) | (key[6] << 8) | key[7],
      (key[8] << 24) | (key[9] << 16) | (key[10] << 8) | key[11],
      (key[12] << 24) | (key[13] << 16) | (key[14] << 8) | key[15]
    ];
    
    const FK = [0xa3b1bac6, 0x56aa3350, 0x677d9197, 0xb27022dc];
    
    let K = [];
    for (let i = 0; i < 4; i++) {
      K[i] = MK[i] ^ FK[i];
    }
    
    for (let i = 0; i < 32; i++) {
      K[i + 4] = K[i] ^ this.sms4Lt(K[i + 1] ^ K[i + 2] ^ K[i + 3] ^ this.sms4Rk(i));
      roundKeys[i] = K[i + 4];
    }
    
    return roundKeys;
  }
  
  sms4Rk(i) {
    const rkTable = [
      0x00070e15, 0x1c232a31, 0x383f464d, 0x545b6269,
      0x70777e85, 0x8c939aa1, 0xa8afb6bd, 0xc4cbd2d9,
      0xe0e7eef5, 0xfc030a11, 0x181f262d, 0x343b4249,
      0x50575e65, 0x6c737a81, 0x888f969d, 0xa4abb2b9,
      0xc0c7ced5, 0xdce3eaf1, 0xf8ff060d, 0x141b2229,
      0x30373e45, 0x4c535a61, 0x686f767d, 0x848b9299,
      0xa0a7aeb5, 0xbcc3cad1, 0xd8dfe6ed, 0xf4fb0209,
      0x10171e25, 0x2c333a41, 0x484f565d, 0x646b7279
    ];
    return rkTable[i];
  }
  
  sms4Lt(x) {
    const b = [0, 0, 0, 0];
    b[0] = this.sBox((x >> 24) & 0xff);
    b[1] = this.sBox((x >> 16) & 0xff);
    b[2] = this.sBox((x >> 8) & 0xff);
    b[3] = this.sBox(x & 0xff);
    
    const y = (b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3];
    return y ^ this.rotl(y, 2) ^ this.rotl(y, 10) ^ this.rotl(y, 18) ^ this.rotl(y, 24);
  }
  
  rotl(x, n) {
    return ((x << n) | (x >>> (32 - n))) >>> 0;
  }
  
  // 加密单个分组
  encryptBlock(input) {
    const X = [
      (input[0] << 24) | (input[1] << 16) | (input[2] << 8) | input[3],
      (input[4] << 24) | (input[5] << 16) | (input[6] << 8) | input[7],
      (input[8] << 24) | (input[9] << 16) | (input[10] << 8) | input[11],
      (input[12] << 24) | (input[13] << 16) | (input[14] << 8) | input[15]
    ];
    
    for (let i = 0; i < 32; i++) {
      const temp = X[i + 1] ^ X[i + 2] ^ X[i + 3] ^ this.roundKeys[i];
      X[i + 4] = this.sms4Lt(temp) ^ this.rotl(temp, 13) ^ this.rotl(temp, 23);
    }
    
    const output = new Uint8Array(16);
    for (let i = 0; i < 4; i++) {
      output[i * 4] = (X[35 - i] >> 24) & 0xff;
      output[i * 4 + 1] = (X[35 - i] >> 16) & 0xff;
      output[i * 4 + 2] = (X[35 - i] >> 8) & 0xff;
      output[i * 4 + 3] = X[35 - i] & 0xff;
    }
    
    return output;
  }
  
  // 加密
  encrypt(data) {
    const input = typeof data === 'string' ? stringToBytes(data) : data;
    
    // PKCS7填充
    const blockSize = 16;
    const padLen = blockSize - (input.length % blockSize);
    const padded = new Uint8Array(input.length + padLen);
    padded.set(input);
    for (let i = input.length; i < padded.length; i++) {
      padded[i] = padLen;
    }
    
    // CBC模式加密（使用全零IV简化实现）
    const iv = new Uint8Array(16);
    const output = [];
    
    for (let i = 0; i < padded.length; i += 16) {
      const block = padded.slice(i, i + 16);
      // IV异或
      for (let j = 0; j < 16; j++) {
        block[j] ^= iv[j];
      }
      // 加密
      iv = this.encryptBlock(block);
      output.push(...iv);
    }
    
    return bytesToHex(new Uint8Array(output));
  }
  
  // 解密
  decrypt(encryptedHex) {
    const encrypted = hexToBytes(encryptedHex);
    const iv = new Uint8Array(16);
    const output = [];
    
    for (let i = 0; i < encrypted.length; i += 16) {
      const block = encrypted.slice(i, i + 16);
      const decrypted = this.encryptBlock(block);
      // IV异或
      for (let j = 0; j < 16; j++) {
        decrypted[j] ^= iv[j];
      }
      iv = block;
      output.push(...decrypted);
    }
    
    // 移除PKCS7填充
    const padLen = output[output.length - 1];
    return bytesToString(new Uint8Array(output.slice(0, -padLen)));
  }
}

// 辅助函数
function stringToBytes(str) {
  return new TextEncoder().encode(str);
}

function bytesToString(bytes) {
  return new TextDecoder().decode(bytes);
}

function bytesToHex(bytes) {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
}

// SM3内部函数
const MOD = 0x100000000;
const T_J = (j, x) => j < 16 ? 0x79bb4511 : 0x7a879d8a;
const T = (j) => j < 16 ? 0x79bb4511 : 0x7a879d8a;

function rotl(x, n) {
  return ((x << n) | (x >>> (32 - n))) >>> 0;
}

function FF(x, y, z, j) {
  return j < 16 ? (x ^ y ^ z) : ((x & y) | (x & z) | (y & z));
}

function GG(x, y, z, j) {
  return j < 16 ? (x ^ y ^ z) : ((x & y) | (~x & z));
}

function P0(x) {
  return x ^ rotl(x, 9) ^ rotl(x, 17);
}

export default { SM3, SM4 };
