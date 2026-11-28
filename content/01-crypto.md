@track crypto
@title Mật mã học (Crypto)
@icon 🔐
@color #f5b942
@summary Từ mật mã cổ điển tới XOR, hàm băm, RSA và AES. Học cách nhận ra khi mật mã bị dùng sai — điều xảy ra trong hầu hết bài Crypto.
@tools CyberChef, Python, pycryptodome, SageMath, dCode, hashcat/john

=== co-dien | Mật mã cổ điển: Caesar, ROT13, Atbash | 1 | 30
## Mật mã thay thế (substitution)

Mỗi chữ cái được thay bằng một chữ khác theo một quy tắc cố định.

### Caesar

Dịch mỗi chữ đi **k** vị trí trong bảng chữ cái. Với k = 3: `A→D, B→E, …, Z→C`.

```
Bản rõ:   HELLO
k = 3:    KHOOR
```

Chỉ có **25 khoá** khả dĩ → thử hết (brute-force) trong nháy mắt:

```python
def caesar(s, k):
    out = ''
    for c in s:
        if c.isalpha():
            base = ord('A') if c.isupper() else ord('a')
            out += chr((ord(c) - base + k) % 26 + base)
        else:
            out += c
    return out

for k in range(26):
    print(k, caesar('mshn{...}', -k))
```

### ROT13

Caesar với k = 13. Đặc biệt: áp dụng 2 lần lại ra bản gốc. `flag` ↔ `synt`.

### Atbash

Đảo ngược bảng chữ cái: `A↔Z, B↔Y, …`. Không có khoá.

## Nhận diện

- Dấu câu, khoảng trắng, `{}` **giữ nguyên** vị trí → nghi Caesar/thay thế.
- Biết trước bản rõ bắt đầu bằng `flag{` → so chữ đầu là ra k ngay: `m` − `f` = 7.

## Phân tích tần suất

Với thay thế đơn bảng tuỳ ý (không chỉ dịch), dùng tần suất chữ cái: tiếng Anh hay gặp nhất là `E T A O I N`. Công cụ: **quipqiup**, dCode.
--- quiz
? Caesar có bao nhiêu khoá thực sự khác nhau?
- 26
+ 25
- 256
> Dịch 0 hoặc 26 là giữ nguyên, nên còn 25 khoá có ý nghĩa.
? Áp dụng ROT13 hai lần liên tiếp lên một chuỗi sẽ được?
+ Chuỗi ban đầu
- ROT26 khác chuỗi ban đầu
- Chuỗi ngẫu nhiên
? Bạn biết bản rõ bắt đầu bằng "flag{" và bản mã bắt đầu "mshn{". Khoá Caesar là?
- 5
+ 7
- 13
--- exercise
Bản mã sau dùng **Caesar** với khoá chưa biết. Biết flag có dạng `flag{...}`, hãy giải:

```
mshn{jhlzhy_zhshk}
```
answer: flag{caesar_salad}
hint: So sánh chữ 'm' với 'f' để tìm khoá, hoặc dùng Toolbox → Caesar brute-force.
solution:
`m`(12) − `f`(5) = 7 → dịch ngược 7: `flag{caesar_salad}`. Trong Toolbox chọn *Caesar brute-force* và tìm dòng bắt đầu bằng `flag{`.
--- practice
- [CryptoHack — Introduction](https://cryptohack.org/courses/intro/course_details/)
- [quipqiup — giải thay thế tự động](https://quipqiup.com/)

=== vigenere | Vigenère và mật mã đa bảng | 2 | 30
## Ý tưởng

Vigenère dùng **một từ khoá**, mỗi chữ của khoá cho một độ dịch Caesar khác nhau, lặp lại theo chu kỳ.

```
Bản rõ:  f l a g v i g e n e r e
Khoá:    K E Y K E Y K E Y K E Y
Dịch:   +10 +4 +24 ...
Bản mã:  p p y q ...
```

Chữ cái ngoài a-z (như `{ _ }`) thường được bỏ qua và **không tiêu thụ** chữ khoá.

## Phá Vigenère

1. **Tìm độ dài khoá**: phương pháp Kasiski (khoảng cách giữa các đoạn lặp) hoặc *Index of Coincidence*.
2. Chia bản mã thành *n* nhóm (n = độ dài khoá) — mỗi nhóm là một Caesar.
3. Phá từng Caesar bằng phân tích tần suất.

**Known-plaintext**: nếu biết bản rõ bắt đầu bằng `flag`, trừ từng chữ là ra ngay các chữ đầu của khoá:

```
p − f = 10 → K
p − l = 4  → E
y − a = 24 → Y
```

## Mật mã hoán vị (transposition)

Không đổi chữ, chỉ **đổi vị trí**: Rail fence, Columnar. Dấu hiệu: tần suất chữ giống tiếng Anh bình thường nhưng đọc không ra nghĩa.
--- quiz
? Vigenère thực chất là?
+ Nhiều mật mã Caesar xen kẽ theo từ khoá
- Một mật mã Caesar duy nhất
- Mã hoá RSA
? Bản mã có tần suất chữ cái giống hệt tiếng Anh nhưng đọc không có nghĩa, khả năng cao là?
- Caesar
+ Mật mã hoán vị (transposition)
- Base64
--- exercise
Giải mã **Vigenère** với khoá `KEY` (chữ ngoài a-z giữ nguyên, không tiêu thụ khoá):

```
ppyq{zgqilovc_sw_nypw}
```
answer: flag{vigenere_is_poly}
hint: Toolbox → Vigenère decode, khoá KEY.
solution:
Trừ lần lượt K(10), E(4), Y(24), lặp lại, chỉ trên chữ cái: `flag{vigenere_is_poly}`.

=== xor | XOR — phép toán số 1 của CTF | 1 | 35
## XOR là gì?

XOR (`^`) so sánh từng bit: **giống nhau → 0, khác nhau → 1**.

| a | b | a ^ b |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

## Tính chất vàng

```
a ^ 0 = a
a ^ a = 0
a ^ b = b ^ a
(a ^ b) ^ b = a       ← mã hoá và giải mã là CÙNG một phép
```

Nên nếu `cipher = plain ^ key` thì:

- `plain = cipher ^ key`
- `key = cipher ^ plain` ← **biết bản rõ là ra khoá** (known-plaintext)

## XOR khoá 1 byte

Chỉ 256 khả năng → brute-force, chọn kết quả toàn ký tự in được:

```python
ct = bytes.fromhex('242e2325...')
for k in range(256):
    pt = bytes(c ^ k for c in ct)
    if pt.startswith(b'flag'):
        print(k, pt)
```

Mẹo nhanh hơn: biết byte đầu là `f` (0x66) → `k = ct[0] ^ 0x66`.

## XOR khoá lặp (repeating-key)

Khoá nhiều byte lặp lại: `ICEICEICE…`. Nếu biết vài byte bản rõ (`flag{`), XOR với bản mã → lộ khoá.

## One-Time Pad dùng lại

OTP an toàn tuyệt đối **chỉ khi** khoá ngẫu nhiên, dài bằng bản tin và **dùng một lần**. Dùng lại khoá:

```
c1 ^ c2 = (p1 ^ k) ^ (p2 ^ k) = p1 ^ p2
```

Khoá bị triệt tiêu! Biết p1 → ra p2.
--- quiz
? 0b1100 ^ 0b1010 bằng bao nhiêu?
+ 0b0110
- 0b1110
- 0b1000
? Nếu cipher = plain ^ key và bạn biết plain, làm sao tìm key?
- key = plain ^ plain
+ key = cipher ^ plain
- Không thể
? Vì sao dùng lại khoá One-Time Pad là nguy hiểm?
+ Vì c1 ^ c2 = p1 ^ p2, khoá bị triệt tiêu
- Vì khoá bị ngắn đi
- Vì bản mã dài ra
--- exercise
Flag bị XOR với **một byte** khoá. Bản mã (hex):

```
242e2325393a2d301d312b2c252e271d203b36273f
```
answer: flag{xor_single_byte}
hint: Byte đầu 0x24 phải ứng với 'f' (0x66). Khoá = 0x24 ^ 0x66.
solution:
Khoá = `0x24 ^ 0x66 = 0x42`. XOR toàn bộ với 0x42:
```python
bytes(c ^ 0x42 for c in bytes.fromhex('242e2325...'))
# b'flag{xor_single_byte}'
```
--- practice
- [CryptoHack — XOR](https://cryptohack.org/courses/intro/xor0/)

=== xor-lap | XOR khoá lặp và known-plaintext | 2 | 30
## Bài toán

Bản mã được XOR với khoá nhiều byte lặp lại. Không biết khoá, nhưng biết flag bắt đầu bằng `flag{`.

## Bước 1 — lộ khoá từ phần đã biết

```python
ct = bytes.fromhex('2f2f242e38...')
known = b'flag{'
partial = bytes(c ^ p for c, p in zip(ct, known))
print(partial)   # các byte khoá đầu tiên, sẽ thấy lặp lại
```

Nếu kết quả là `ICEIC` → khoá có thể là `ICE` (độ dài 3).

## Bước 2 — giải toàn bộ

```python
key = b'ICE'
pt = bytes(c ^ key[i % len(key)] for i, c in enumerate(ct))
```

## Khi không biết bản rõ

Dùng **Hamming distance** để đoán độ dài khoá, rồi chia thành các cột, mỗi cột là XOR 1 byte → chấm điểm theo tần suất tiếng Anh. Đây là bài kinh điển trong *Cryptopals Set 1*.
--- quiz
? XOR 5 byte đầu bản mã với "flag{" được "ICEIC". Độ dài khoá có khả năng là?
- 5
+ 3
- 1
--- exercise
Flag bị XOR với khoá lặp **3 ký tự** (chưa biết). Bản mã hex:

```
2f2f242e38372c332028372c27241a22263c163b2a3b3e
```
answer: flag{repeating_key_xor}
hint: XOR 3 byte đầu với "fla" để lộ khoá — một từ tiếng Anh viết hoa.
solution:
`0x2f^0x66 = 0x49 'I'`, `0x2f^0x6c = 0x43 'C'`, `0x24^0x61 = 0x45 'E'` → khoá `ICE`. Toolbox → XOR, khoá dạng text `ICE` → `flag{repeating_key_xor}`.
--- practice
- [Cryptopals — Set 1](https://cryptopals.com/sets/1)

=== hash | Hàm băm và bẻ mật khẩu | 1 | 30
## Hash là gì?

Hàm băm biến dữ liệu bất kỳ thành một chuỗi độ dài cố định. Tính chất:

- **Một chiều**: không suy ngược từ hash ra dữ liệu.
- **Tất định**: cùng input → cùng hash.
- **Hiệu ứng thác**: đổi 1 bit input → hash thay đổi hoàn toàn.

## Nhận diện qua độ dài (hex)

| Độ dài | Thuật toán | Ghi chú |
|---|---|---|
| 32 | MD5 | Đã bị phá va chạm — không dùng cho bảo mật |
| 40 | SHA-1 | Đã bị phá va chạm |
| 64 | SHA-256 | Đang an toàn |
| 128 | SHA-512 | |
| `$2b$...` | bcrypt | Chậm có chủ đích — dùng cho mật khẩu |
| `$6$...` | sha512crypt | Linux `/etc/shadow` |

## "Giải" hash = đoán

Không có phép giải ngược. Ta **đoán** input, băm thử và so sánh:

- **Từ điển (wordlist)**: thử từng mật khẩu phổ biến (`rockyou.txt` ~14 triệu dòng).
- **Brute-force**: thử mọi tổ hợp ký tự — chỉ khả thi với chuỗi ngắn.
- **Rainbow table / tra cứu online**: bảng hash tính sẵn cho mật khẩu phổ biến.

```bash
john --wordlist=rockyou.txt --format=raw-md5 hash.txt
hashcat -m 0 hash.txt rockyou.txt      # -m 0 = MD5, 100 = SHA1, 1400 = SHA256
```

## Salt

Salt là chuỗi ngẫu nhiên ghép vào mật khẩu trước khi băm, khiến rainbow table vô dụng và hai người cùng mật khẩu có hash khác nhau. Hệ thống thật nên dùng **bcrypt / scrypt / Argon2** có salt.

> [!NOTE]
> Chỉ crack hash trong bài CTF hoặc của chính bạn. Crack hash rò rỉ của người khác là vi phạm pháp luật.
--- quiz
? Hash hex dài 64 ký tự nhiều khả năng là?
- MD5
- SHA-1
+ SHA-256
? Salt giúp chống lại điều gì?
+ Rainbow table và việc hai người cùng mật khẩu có cùng hash
- Brute-force mọi trường hợp
- Va chạm hash MD5
? "Giải mã" một hash MD5 thực chất là?
- Chạy hàm MD5 ngược
+ Đoán input, băm thử rồi so sánh
- Dùng khoá bí mật
--- exercise
Hash MD5 sau là của một trong bốn mật khẩu: `sunshine`, `dragon`, `monkey`, `letmein`. Là mật khẩu nào?

```
d0763edaa9d9bd2a9516280e9044d885
```
answer: monkey
hint: Toolbox → MD5, băm thử từng từ và so sánh.
solution:
Băm thử từng từ — `md5("monkey") = d0763edaa9d9bd2a9516280e9044d885`. Đây chính là tấn công từ điển thu nhỏ.
--- practice
- [hashcat — bảng mode](https://hashcat.net/wiki/doku.php?id=example_hashes)

=== so-hoc-modulo | Số học modulo — nền móng của RSA | 2 | 35
## Phép chia lấy dư

`a mod n` là số dư khi chia a cho n. `17 mod 5 = 2`. Ta viết `a ≡ b (mod n)` nếu a và b cùng số dư.

Tính chất quan trọng: cộng, trừ, nhân đều "đi qua" modulo:

```
(a * b) mod n = ((a mod n) * (b mod n)) mod n
```

Nhờ đó tính `3^200 mod 13` không cần số khổng lồ: **lũy thừa nhanh** (square-and-multiply) — Python `pow(a, e, n)`.

## Ước chung lớn nhất (GCD)

```python
from math import gcd
gcd(48, 18)   # 6
```

Hai số **nguyên tố cùng nhau** nếu gcd = 1.

## Nghịch đảo modulo

`d` là nghịch đảo của `e` mod `m` nếu `e·d ≡ 1 (mod m)`. Tồn tại khi gcd(e, m) = 1. Tìm bằng **thuật toán Euclid mở rộng**:

```python
d = pow(e, -1, m)      # Python 3.8+
```

## Hàm Euler φ(n)

Số các số từ 1..n nguyên tố cùng nhau với n. Với p, q nguyên tố: `φ(p·q) = (p−1)(q−1)`.

**Định lý Euler**: nếu gcd(a, n) = 1 thì `a^φ(n) ≡ 1 (mod n)`. Đây là lý do RSA giải mã được.
--- quiz
? 17 mod 5 bằng?
- 3
+ 2
- 12
? Nghịch đảo modulo của e theo m tồn tại khi nào?
+ gcd(e, m) = 1
- e > m
- m là số chẵn
? Với p = 61, q = 53 (nguyên tố), φ(p·q) bằng?
+ 3120
- 3233
- 3232
--- exercise
Tìm nghịch đảo modulo của **e = 17** theo **m = 3120** (tức số d sao cho 17·d ≡ 1 mod 3120).
answer: 2753
hint: Python: pow(17, -1, 3120). Hoặc Toolbox → Nghịch đảo modulo.
solution:
`pow(17, -1, 3120) = 2753`. Kiểm tra: `17 × 2753 = 46801 = 15 × 3120 + 1`. ✔️

=== rsa | RSA từ A tới Z | 2 | 45
## Sinh khoá

1. Chọn hai số nguyên tố lớn **p, q**.
2. `n = p · q` (modulus — công khai).
3. `φ = (p−1)(q−1)`.
4. Chọn `e` (thường 65537) với gcd(e, φ) = 1.
5. `d = e⁻¹ mod φ` (khoá bí mật).

**Khoá công khai**: (n, e). **Khoá bí mật**: d (và p, q).

## Mã hoá và giải mã

```
c = m^e mod n         (mã hoá)
m = c^d mod n         (giải mã)
```

Trong đó m là bản tin dạng số: `m = int.from_bytes(b'flag{...}', 'big')`.

## Ví dụ đồ chơi

```python
p, q = 61, 53
n = p * q              # 3233
phi = (p-1)*(q-1)      # 3120
e = 17
d = pow(e, -1, phi)    # 2753
c = pow(65, e, n)      # 2790
m = pow(c, d, n)       # 65 → 'A'
```

## Vì sao an toàn?

Biết n mà không phân tích được n = p·q thì không tính được φ, nên không có d. Với n 2048 bit, phân tích là bất khả thi với máy tính hiện nay.

## Các lỗi RSA hay gặp trong CTF

| Lỗi | Dấu hiệu | Ý tưởng giải |
|---|---|---|
| n nhỏ | n vài chục chữ số | Phân tích bằng **factordb**, sympy, yafu |
| e nhỏ, m nhỏ | e = 3, không padding | m^e < n → **căn bậc e** của c |
| Chung thừa số | nhiều khoá n1, n2 | `gcd(n1, n2)` ra p |
| p, q gần nhau | | Phân tích **Fermat** |
| Cùng n, khác e | 2 bản mã cùng m | **Common modulus** (Euclid mở rộng) |
| d nhỏ | e rất lớn | Tấn công **Wiener** |

Công cụ: `RsaCtfTool`, SageMath, factordb.com.
--- quiz
? Trong RSA, thành phần nào là bí mật?
- n
- e
+ d (và p, q)
? Vì sao biết n mà không có p, q thì khó tìm d?
+ Vì cần φ(n) = (p−1)(q−1), mà phân tích n lớn là cực khó
- Vì d được lưu trên server
- Vì e quá lớn
? Bạn có hai khoá công khai n1, n2 và gcd(n1, n2) > 1. Điều đó nghĩa là?
+ Hai khoá dùng chung một số nguyên tố — phân tích được cả hai
- Hai khoá an toàn hơn
- Không có ý nghĩa gì
--- exercise
RSA đồ chơi: **p = 61, q = 53, e = 17**. Bạn nhận được bản mã **c = 2557**. Hãy giải mã, nhập số m (dạng số thập phân).
answer: 42
hint: n = 3233, φ = 3120, d = 2753. m = pow(c, d, n).
solution:
```python
n = 61*53; phi = 60*52
d = pow(17, -1, phi)     # 2753
pow(2557, d, n)          # 42
```
--- practice
- [CryptoHack — RSA](https://cryptohack.org/courses/public-key/course_details/)
- [factordb — tra cứu phân tích số](http://factordb.com/)

=== aes-che-do | Mã hoá đối xứng: AES và các chế độ | 3 | 40
## Mã khối (block cipher)

AES mã hoá từng **khối 16 byte** với khoá 128/192/256 bit. Bản thân AES rất an toàn — bài CTF hầu như luôn khai thác **cách dùng**.

## Padding PKCS#7

Bản tin được đệm cho đủ bội 16. Thiếu n byte → thêm n byte giá trị n: `...\x03\x03\x03`.

## Các chế độ (mode)

| Mode | Cách hoạt động | Điểm yếu kinh điển |
|---|---|---|
| **ECB** | Mỗi khối mã hoá độc lập | Khối rõ giống nhau → khối mã giống nhau (lộ mẫu, "chim cánh cụt ECB") |
| **CBC** | Khối rõ XOR với khối mã trước, cần IV | Bit-flipping; padding oracle nếu server báo lỗi padding |
| **CTR** | Mã hoá bộ đếm thành keystream rồi XOR | Dùng lại nonce = dùng lại OTP |
| **GCM** | CTR + xác thực | Dùng lại nonce làm lộ khoá xác thực |

## Nhận diện ECB

Chia bản mã thành khối 16 byte; nếu có khối **trùng nhau** → gần như chắc chắn ECB.

```python
blocks = [ct[i:i+16] for i in range(0, len(ct), 16)]
print(len(blocks) != len(set(blocks)))
```

## Dùng pycryptodome đúng cách

```python
from Crypto.Cipher import AES
from Crypto.Random import get_random_bytes
key = get_random_bytes(16)
cipher = AES.new(key, AES.MODE_GCM)
ct, tag = cipher.encrypt_and_digest(b'secret')
# lưu cipher.nonce, ct, tag ; mỗi lần mã hoá dùng nonce mới
```

> [!TIP]
> Đọc kỹ code đề cho: tìm chỗ **IV/nonce cố định**, **khoá sinh từ thời gian**, **server trả lỗi khác nhau** — đó là điểm vào.
--- quiz
? AES mã hoá theo khối bao nhiêu byte?
- 8
+ 16
- 32
? Dấu hiệu nhận ra chế độ ECB là?
+ Có các khối bản mã 16 byte trùng nhau
- Bản mã luôn dài 32 byte
- Có IV ở đầu
? Dùng lại nonce ở chế độ CTR tương đương với?
+ Dùng lại khoá One-Time Pad
- Tăng độ an toàn
- Không ảnh hưởng gì
--- exercise
Bản tin dài **20 byte** được đệm PKCS#7 lên bội số của 16. Byte đệm có giá trị bao nhiêu (số thập phân)?
answer: 12
hint: 20 byte → làm tròn lên 32 byte. Thiếu bao nhiêu byte?
solution:
32 − 20 = 12 byte đệm, mỗi byte có giá trị **12** (`\x0c`).
--- practice
- [CryptoHack — Symmetric Ciphers](https://cryptohack.org/courses/symmetric/course_details/)
- [Cryptopals — Set 2](https://cryptopals.com/sets/2)

=== rsa-nang-cao | RSA nâng cao: các tấn công kinh điển | 3 | 40
## e nhỏ không padding

Nếu `e = 3` và `m³ < n` thì phép modulo không xảy ra: `c = m³` → `m = ∛c` (căn nguyên).

```python
from gmpy2 import iroot
m, exact = iroot(c, 3)
```

## Håstad broadcast

Cùng m, e = 3, gửi cho 3 người với n1, n2, n3 khác nhau → dùng **Định lý số dư Trung Hoa (CRT)** ghép lại m³, rồi lấy căn.

## Common modulus

Cùng n, hai số mũ e1, e2 nguyên tố cùng nhau, cùng m. Tìm a, b sao cho `a·e1 + b·e2 = 1` (Euclid mở rộng):

```
m = c1^a · c2^b mod n
```

## Wiener (d nhỏ)

Khi `d < n^0.25 / 3`, d xuất hiện trong khai triển **liên phân số** của e/n. Dấu hiệu: e rất lớn, gần bằng n.

## Fermat (p ≈ q)

Nếu p, q rất gần nhau, `n = a² − b²` với a ≈ √n. Tăng dần a từ ⌈√n⌉ cho tới khi `a² − n` là số chính phương.

## Coppersmith và lattice

Biết **một phần** của p hoặc m → dùng lattice (LLL) trong SageMath. Đây là chủ đề nâng cao, thường xuất hiện ở bài Hard.

> [!TIP]
> Bộ ba công cụ: **SageMath** (toán), **RsaCtfTool** (thử tự động nhiều tấn công), **factordb** (tra cứu).
--- quiz
? Với e = 3 và m nhỏ đến mức m³ < n, cách giải là?
+ Lấy căn bậc ba nguyên của c
- Phân tích n
- Brute-force d
? Tấn công Wiener áp dụng khi?
- e = 3
+ d nhỏ (thường thấy e rất lớn)
- p = q
? Ghép 3 bản mã của cùng m với 3 modulus khác nhau dùng định lý nào?
+ Định lý số dư Trung Hoa (CRT)
- Định lý Fermat nhỏ
- Định lý Pythagore
--- exercise
Với e = 3, không padding, bản mã **c = 74088** (và n rất lớn hơn c). Bản rõ m là bao nhiêu?
answer: 42
hint: m = căn bậc ba của c.
solution:
42³ = 74088 → m = **42**. Vì m³ < n nên phép mod không có tác dụng, chỉ cần lấy căn bậc ba.
--- practice
- [RsaCtfTool](https://github.com/RsaCtfTool/RsaCtfTool)
- [SageMath](https://www.sagemath.org/)
