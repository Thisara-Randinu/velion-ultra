export type Finish = "Titanium Black" | "Lunar Silver" | "Mystic Violet";

export const finishData: Record<Finish, { swatch: string; frame: string; body: string; glass: string }> = {
  "Titanium Black": { swatch: "#27282c", frame: "#858790", body: "#24262b", glass: "#0a0b0e" },
  "Lunar Silver": { swatch: "#c7c8c5", frame: "#aeb0b7", body: "#c7c8c5", glass: "#18191d" },
  "Mystic Violet": { swatch: "#aaa1bd", frame: "#91899f", body: "#aaa1bd", glass: "#17151d" },
};

export const specifications = {
  display: [["Display", "6.8-inch LTPO AMOLED"], ["Resolution", "3200 × 1440"], ["Refresh rate", "1–120 Hz adaptive"], ["Peak brightness", "3,000 nits"]],
  design: [["Frame", "Titanium"], ["Rear panel", "Matte glass"], ["Water resistance", "IP68"], ["Storage", "256 GB / 512 GB / 1 TB"]],
  cameras: [["Main camera", "200 MP wide"], ["Ultra-wide", "50 MP"], ["Telephoto", "50 MP, 5× optical zoom"], ["Front camera", "32 MP"], ["Video", "8K at 30 fps, 4K at 120 fps"]],
  performance: [["Processor", "Velion V1 Ultra"], ["RAM", "12 GB"], ["Storage", "256 GB / 512 GB / 1 TB"]],
  battery: [["Battery", "5,500 mAh"], ["Wired charging", "80 W"], ["Wireless charging", "30 W"]],
  connectivity: [["Connectivity", "5G, Wi-Fi 7, Bluetooth, NFC, USB-C"]],
  security: [["Security", "Ultrasonic fingerprint recognition"]],
  software: [["Operating system", "Velion OS"]],
};
