@track chuyen-de
@title Chuyên đề mở rộng
@icon 🚀
@color #ff5fa2
@summary Các mảng mới nổi trong CTF hiện đại: bảo mật AI/LLM, phần cứng và IoT, phân tích mã độc (góc nhìn phòng thủ), blockchain và mobile.
@tools Python/NumPy, binwalk, Ghidra, Wireshark, VirusTotal, ANY.RUN, Remix IDE, jadx

=== ai-security | Bảo mật AI và LLM | 2 | 35
## Bề mặt tấn công của hệ thống AI

| Rủi ro | Mô tả | Phòng chống |
|---|---|---|
| **Prompt injection** | Văn bản (trong input hay tài liệu mô hình đọc) chứa chỉ dẫn khiến LLM bỏ qua quy tắc gốc | Tách dữ liệu và chỉ dẫn, quyền tối thiểu cho tool, xác nhận của người dùng với hành động nhạy cảm |
| Rò rỉ dữ liệu | Mô hình lộ system prompt, dữ liệu huấn luyện | Không đặt bí mật trong prompt, lọc output |
| **Data poisoning** | Dữ liệu huấn luyện/RAG bị cài mẫu độc | Kiểm soát nguồn dữ liệu, kiểm định |
| Adversarial example | Nhiễu nhỏ khiến mô hình phân loại sai | Huấn luyện đối kháng, kiểm tra độ bền |
| Membership inference | Đoán một mẫu có nằm trong tập huấn luyện | Differential privacy, chống overfit |
| Model extraction | Sao chép mô hình qua API | Giới hạn truy vấn, giám sát |

Tham khảo khung: **OWASP Top 10 for LLM Applications**, **MITRE ATLAS**.

## Prompt injection gián tiếp

Nguy hiểm nhất khi LLM có **công cụ** (đọc email, duyệt web, chạy lệnh): một trang web/email chứa chỉ dẫn ẩn có thể khiến agent thực hiện hành động ngoài ý muốn người dùng. Nguyên tắc: *nội dung mô hình đọc được là dữ liệu, không phải mệnh lệnh*.

## Toán nền: logistic regression

Nhiều bài AI CTF dùng mô hình nhỏ để bạn tính tay:

```
z = w·x + b
p = sigmoid(z) = 1 / (1 + e^(−z))
```

```python
import numpy as np
w, b = np.array([0.8, -0.5]), 0.1
x = np.array([2, 1])
z = w @ x + b                 # 1.2
p = 1 / (1 + np.exp(-z))      # ≈ 0.7685
```
--- quiz
? Prompt injection gián tiếp nguy hiểm nhất khi nào?
+ Khi LLM có quyền dùng công cụ và đọc nội dung từ nguồn không tin cậy
- Khi mô hình nhỏ
- Khi chạy offline
? Biện pháp nào giúp giảm rủi ro membership inference?
+ Differential privacy và hạn chế overfitting
- Tăng learning rate
- Bỏ tập kiểm tra
--- exercise
Mô hình logistic với `w = [0.8, -0.5]`, `b = 0.1`, input `x = [2, 1]`. Tính `z = w·x + b` (một chữ số thập phân).
answer: 1.2
hint: 0.8×2 + (−0.5)×1 + 0.1
solution:
1.6 − 0.5 + 0.1 = **1.2**, xác suất sigmoid(1.2) ≈ 0.7685.
--- practice
- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/)
- [Gandalf (Lakera) — trò chơi học prompt injection hợp pháp](https://gandalf.lakera.ai/)

=== iot-firmware | Phần cứng, IoT và firmware | 2 | 35
## Giao tiếp phần cứng phổ biến

| Giao tiếp | Dây | Ghi chú |
|---|---|---|
| **UART** | TX, RX, GND | Console nối tiếp; baud rate phổ biến 9600, **115200** |
| **SPI** | MOSI, MISO, SCK, CS | Chip flash chứa firmware |
| **I²C** | SDA, SCL | EEPROM, cảm biến |
| **JTAG/SWD** | nhiều chân | Debug vi điều khiển |
| **CAN** | CAN-H, CAN-L | Mạng trong ô tô |

Trong CTF, bài phần cứng thường cho **file tín hiệu** (logic analyzer `.sal`, `.vcd`, CSV) → mở bằng **Saleae Logic 2** / **PulseView** và giải mã giao thức.

## Phân tích firmware

```bash
binwalk firmware.bin           # xem cấu trúc: header, kernel, filesystem
binwalk -e firmware.bin        # trích xuất
unsquashfs rootfs.squashfs     # giải nén SquashFS
grep -r "password" squashfs-root/etc/
```

Tìm: mật khẩu mặc định, khoá riêng (`*.pem`), script khởi động (`/etc/init.d`), web server nhúng, file cấu hình.

## Giao thức IoT

- **MQTT** (port 1883): publish/subscribe theo topic; broker không xác thực là cấu hình sai phổ biến.
- **Modbus/TCP** (port 502): công nghiệp, không xác thực theo thiết kế.
- **CoAP** (UDP 5683): như HTTP thu gọn cho thiết bị nhỏ.

> [!NOTE]
> Chỉ phân tích thiết bị của bạn hoặc file đề cho. Can thiệp hệ thống điều khiển công nghiệp thật là cực kỳ nguy hiểm và bất hợp pháp.
--- quiz
? Baud rate UART phổ biến nhất trên router/thiết bị nhúng?
+ 115200
- 1
- 65535
? Công cụ nào trích xuất filesystem từ file firmware?
+ binwalk
- nmap
- john
? MQTT mặc định chạy trên port nào?
+ 1883
- 22
- 443
--- exercise
`binwalk firmware.bin` cho kết quả:

```
DECIMAL    HEXADECIMAL  DESCRIPTION
0          0x0          uImage header, OS: Linux, image name: "Kernel"
64         0x40         LZMA compressed data
1572864    0x180000     Squashfs filesystem, little endian, version 4.0
```

Filesystem gốc dùng định dạng gì? (một từ)
answer: squashfs
hint: Nhìn dòng thứ ba.
solution:
**SquashFS** — filesystem nén chỉ đọc, rất phổ biến trên router. Trích bằng `binwalk -e` hoặc `dd skip=1572864` rồi `unsquashfs`.
--- practice
- [Saleae Logic 2](https://www.saleae.com/downloads/)
- [Microcorruption — CTF phần cứng/nhúng trong trình duyệt](https://microcorruption.com/)

=== malware-analysis | Phân tích mã độc: góc nhìn phòng thủ | 2 | 40
## Mục tiêu

Phân tích mã độc để **phát hiện, ngăn chặn và khắc phục**: nó làm gì, liên lạc với đâu, tồn tại thế nào, dấu hiệu nhận biết (IOC) là gì.

## An toàn là trên hết

> [!WARNING]
> - Chỉ phân tích trong **máy ảo cô lập**, snapshot trước khi bắt đầu, tắt chia sẻ thư mục/clipboard, mạng tách biệt (host-only hoặc giả lập bằng INetSim/FakeNet-NG).
> - Đổi đuôi mẫu (`.exe` → `.exe_`), lưu trong file nén có mật khẩu (quy ước `infected`).
> - Bài CTF Malware thường dùng mẫu vô hại hoặc đã vô hiệu hoá — vẫn giữ thói quen an toàn.

## Phân tích tĩnh cơ bản (triage)

```bash
sha256sum sample.exe_        # định danh, tra VirusTotal bằng hash (không upload file nhạy cảm)
file sample.exe_ ; strings -n 8 sample.exe_ ; floss sample.exe_
```

- **PE header** (PE-bear, pestudio, Detect It Easy): thời điểm biên dịch, section lạ, packer, **import** (ví dụ `VirtualAlloc`, `CreateRemoteThread`, `RegSetValueEx`, `InternetOpenUrl`).
- Chuỗi: URL, IP, tên mutex, khoá registry, tên file.

## Phân tích động

Chạy trong sandbox và quan sát: **Process Monitor**, **Process Explorer**, **Wireshark**, Regshot; hoặc sandbox online (ANY.RUN, Hybrid Analysis) cho mẫu công khai.

## Script bị làm rối (PowerShell, JS, VBA)

Lớp phổ biến: Base64, nén, nối chuỗi, đảo ngược. PowerShell `-EncodedCommand` dùng **Base64 của UTF-16LE**. Gỡ từng lớp trong CyberChef ("From Base64" → "Decode text UTF-16LE"), **không chạy** script.

## Persistence — nơi mã độc tự khởi động (Windows)

| Vị trí | Ví dụ |
|---|---|
| Run keys | `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` |
| Scheduled Tasks | `schtasks /query /fo LIST /v` |
| Services | Dịch vụ mới, Event 7045 |
| Startup folder | `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup` |
| WMI subscriptions | Event consumers |

## Đầu ra: IOC và quy tắc phát hiện

IOC (hash, domain, IP, mutex, đường dẫn) và quy tắc **YARA**:

```yara
rule Demo_Config_Marker {
  strings:
    $s1 = "beacon_interval=" ascii
    $s2 = { 4D 5A }
  condition:
    $s2 at 0 and $s1
}
```

Ánh xạ hành vi sang **MITRE ATT&CK** để đội phòng thủ dùng chung ngôn ngữ.
--- quiz
? Vì sao nên đổi đuôi mẫu thành .exe_ ?
+ Tránh vô tình chạy mẫu bằng double-click
- Để mẫu nhỏ hơn
- Để VirusTotal nhận diện
? PowerShell -EncodedCommand là Base64 của bảng mã nào?
+ UTF-16LE
- ASCII
- UTF-32
? Khoá registry Run trong HKCU dùng cho mục đích gì?
+ Tự khởi động chương trình khi người dùng đăng nhập (persistence)
- Lưu mật khẩu Wi-Fi
- Cấu hình màn hình
--- exercise
Ngôn ngữ quy tắc phổ biến dùng để mô tả và quét mẫu mã độc theo chuỗi/byte (như ví dụ trong bài) tên là gì?
answer: YARA || yara
hint: 4 chữ cái.
solution:
**YARA** — "the pattern matching swiss knife for malware researchers". Quy tắc gồm phần `strings` và `condition`.
--- practice
- [MITRE ATT&CK](https://attack.mitre.org/)
- [YARA documentation](https://yara.readthedocs.io/)
- [Practical Malware Analysis labs (sách kinh điển)](https://nostarch.com/malware)

=== blockchain-mobile | Blockchain và Mobile | 3 | 35
## Smart contract (Ethereum/Solidity)

Smart contract là chương trình chạy trên blockchain, **công khai và không sửa được** sau khi triển khai. Lớp lỗi kinh điển:

| Lỗi | Ý tưởng | Phòng chống |
|---|---|---|
| **Reentrancy** | Gọi ra ngoài trước khi cập nhật trạng thái | Checks-Effects-Interactions, `ReentrancyGuard` |
| Access control | Hàm quản trị thiếu `onlyOwner` | Kiểm tra quyền rõ ràng |
| "Private" không bí mật | Biến `private` vẫn đọc được từ storage | Không lưu bí mật on-chain |
| Randomness yếu | Dùng `block.timestamp` làm số ngẫu nhiên | Chainlink VRF / commit-reveal |
| Tràn số | (Solidity < 0.8) | Solidity ≥ 0.8 có kiểm tra mặc định |

Môi trường học hợp pháp: **Ethernaut** (OpenZeppelin), **Damn Vulnerable DeFi** — chạy trên testnet/local, không đụng tiền thật.

## Mobile (Android)

1. Giải nén và đọc code: `jadx-gui app.apk`.
2. Kiểm tra `AndroidManifest.xml`: `android:exported`, `debuggable`, `allowBackup`, quyền.
3. Tìm bí mật trong `strings.xml`, file assets, thư viện native (`.so` → Ghidra).
4. Phân tích động trên **emulator** của bạn: Frida, objection (chỉ với app của bạn hoặc bài CTF).

Tài liệu chuẩn: **OWASP MASTG** (Mobile Application Security Testing Guide) và các app luyện tập như *InsecureBankv2*, *DIVA*.
--- quiz
? Trong Solidity, biến khai báo private có thực sự bí mật không?
- Có
+ Không, vẫn đọc được từ storage của blockchain
? Mẫu thiết kế nào chống reentrancy?
+ Checks-Effects-Interactions
- Gọi ra ngoài trước, cập nhật sau
- Dùng block.timestamp
? Thuộc tính manifest nào cho biết component Android có thể được ứng dụng khác gọi?
+ android:exported
- android:label
- android:icon
--- exercise
Trò chơi luyện smart contract hợp pháp của OpenZeppelin, gồm các level phá contract trên testnet, tên là gì?
answer: Ethernaut || ethernaut
hint: Ether + Argonaut.
solution:
**Ethernaut** (ethernaut.openzeppelin.com) — mỗi level là một contract có lỗi để bạn học, chạy trên testnet, không dùng tiền thật.
--- practice
- [Ethernaut](https://ethernaut.openzeppelin.com/)
- [OWASP MASTG](https://mas.owasp.org/MASTG/)
