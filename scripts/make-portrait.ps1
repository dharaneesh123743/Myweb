param([string]$In, [string]$Out)
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class Portrait {
  static float[] BoxBlur(float[] src, int w, int h, int r, int passes) {
    float[] a = (float[])src.Clone(), b = new float[a.Length];
    for (int p = 0; p < passes; p++) {
      for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
        float s = 0; int n = 0;
        for (int k = -r; k <= r; k++) { int xx = x + k; if (xx < 0 || xx >= w) continue; s += a[y*w+xx]; n++; }
        b[y*w+x] = s / n;
      }
      for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
        float s = 0; int n = 0;
        for (int k = -r; k <= r; k++) { int yy = y + k; if (yy < 0 || yy >= h) continue; s += b[yy*w+x]; n++; }
        a[y*w+x] = s / n;
      }
    }
    return a;
  }

  public static void Run(string input, string output, PointF[] poly, int outW) {
    using (var srcImg = new Bitmap(input)) {
      int W = outW, H = (int)Math.Round(srcImg.Height * (outW / (double)srcImg.Width));
      float sc = outW / (float)srcImg.Width;
      using (var img = new Bitmap(W, H, PixelFormat.Format24bppRgb)) {
        using (var g = Graphics.FromImage(img)) {
          g.InterpolationMode = InterpolationMode.HighQualityBicubic;
          g.DrawImage(srcImg, 0, 0, W, H);
        }
        // silhouette mask at quarter resolution, feathered
        int mw = W / 4, mh = H / 4;
        float[] mask = new float[mw * mh];
        using (var m = new Bitmap(mw, mh, PixelFormat.Format24bppRgb)) {
          using (var g = Graphics.FromImage(m)) {
            g.Clear(Color.Black);
            g.SmoothingMode = SmoothingMode.AntiAlias;
            var pts = new PointF[poly.Length];
            for (int i = 0; i < poly.Length; i++) pts[i] = new PointF(poly[i].X * sc / 4f, poly[i].Y * sc / 4f);
            g.FillPolygon(Brushes.White, pts);
          }
          for (int y = 0; y < mh; y++) for (int x = 0; x < mw; x++) mask[y*mw+x] = m.GetPixel(x, y).R / 255f;
        }
        mask = BoxBlur(mask, mw, mh, 3, 2);

        var data = img.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.ReadWrite, PixelFormat.Format24bppRgb);
        int stride = data.Stride;
        byte[] px = new byte[stride * H];
        Marshal.Copy(data.Scan0, px, 0, px.Length);
        for (int y = 0; y < H; y++) {
          for (int x = 0; x < W; x++) {
            int i = y * stride + x * 3;
            float lum = (0.114f * px[i] + 0.587f * px[i+1] + 0.299f * px[i+2]) / 255f;
            // contrast curve
            float c = (lum - 0.5f) * 1.35f + 0.5f;
            c = Math.Max(0f, Math.Min(1f, c));
            // bilinear sample of the feathered mask
            float fx = Math.Min(mw - 1.001f, x / 4f), fy = Math.Min(mh - 1.001f, y / 4f);
            int x0 = (int)fx, y0 = (int)fy; float tx = fx - x0, ty = fy - y0;
            float mv = mask[y0*mw+x0] * (1-tx) * (1-ty) + mask[y0*mw+x0+1] * tx * (1-ty)
                     + mask[(y0+1)*mw+x0] * (1-tx) * ty + mask[(y0+1)*mw+x0+1] * tx * ty;
            // In the soft edge, bright pixels are background wall: suppress them much harder.
            float k = Math.Max(0f, Math.Min(1f, (c - 0.42f) / 0.3f));
            k = k * k * (3 - 2 * k);
            float mEff = mv * (1 - k) + (float)Math.Pow(mv, 7) * k;
            float v = c * (0.03f + 0.97f * mEff);
            byte b = (byte)Math.Round(v * 255f);
            px[i] = b; px[i+1] = b; px[i+2] = b;
          }
        }
        Marshal.Copy(px, 0, data.Scan0, px.Length);
        img.UnlockBits(data);

        var enc = Array.Find(ImageCodecInfo.GetImageEncoders(), e => e.MimeType == "image/jpeg");
        var prm = new EncoderParameters(1);
        prm.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, 88L);
        img.Save(output, enc, prm);
      }
    }
  }
}
"@

# Silhouette outline in original 1500x2000 pixel coordinates (head, hair, collar, shoulders).
$pts = @(
  @(20,2000),@(60,1850),@(90,1660),@(135,1490),@(200,1350),@(290,1230),@(380,1135),@(470,1060),@(580,1000),@(620,945),
  @(575,880),@(530,800),@(505,700),@(470,600),@(430,520),@(410,440),@(430,340),@(500,265),@(610,205),@(740,180),
  @(860,200),@(935,265),@(955,380),@(965,470),@(990,540),@(995,640),@(970,720),@(925,780),@(915,840),@(960,860),
  @(1050,930),@(1170,970),@(1300,1020),@(1375,1090),@(1405,1200),@(1418,1400),@(1428,1700),@(1405,2000)
) | ForEach-Object { New-Object System.Drawing.PointF -ArgumentList $_[0], $_[1] }

[Portrait]::Run($In, $Out, [System.Drawing.PointF[]]$pts, 1050)
"done"
