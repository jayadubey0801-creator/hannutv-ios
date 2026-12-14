const ICON_B64 = "iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAYAAAA9zQYyAAAEnElEQVR4nO3dS24TWxSG0Yp1G0A63EHQZRZMgUEyhcyCbgaRlpUmt3EVZIgf51Tt86jttSR6yC6iT7+PHRs/fPrw+dcy2PHLt9GXQIDH56fRl7A8jAhawPdhRODdghbxfesVd9OgRcw5LeNuErSQKdEi7EP0DYqZUi1aCVtoIbNF1FqHLLSY2SqqoU0LHRnyDK9hst4sLawOeus/QMC5jepjVdBrL1bE96lnL9VBr7k4IbMsfdqpCrr2goTMOS07Kn6VQ8xEqW2jpr2iha65QSFTI7qtmwstZlqqaaakxbBffYuZtSLbuRp06TqLma1KG7rV5MWgxUxvEVFvOnKImWhbmzobdMk6i5lWStq61Oi7oL1zjr041+qqI4d1prW1jf0RtKMGM1lz9Aj/CBaMVBW0daa32uZ+B+3JIHt12m7xQltnRmny9lHYg8OyOG6wf28NFy204wajlTboyEEqgiaVg/MzWRy/fLu90M7PzCLkM4WwJ/+MvoBbRhyJ9vKoNOq4OPPPx0KTiqBJRdCkImhSETSpCJpUBE0qgiYVQZOKoElF0KQiaFIRNKkImlQETSqCJhVBk4qgSUXQpCJoUhE0qQiaVARNKoImFUGTiqBJRdCkImhSETSpCJpUBE0qgiYVQZOKoDc6vr6MvgROCDqAqOch6CDH1xdhT0DQwUQ9lqAbsNbjTP+1biNEfV3a8fVlWb5+D7ktyljo1n7++P8PXQi6F1F3IeierHVzgh5B1M0IehRr3YSgRxN1KEHPwFqHEfRMRL2ZoGdjrTcR9KxEvYqgZ2atqwl6D0RdTNB7Ya2LCHpvRH2VoPfIWl/k/dB75D3WF1novRHzVRZ6L4RcxELvgZiLWeiZCbmahZ6VmFex0LMR8iYWeiZi3sxCz0DIYSz0aGIOZaFHEXITFnoEMTdjoXsScnMWuhcxd2GhWxNyV4I+4/H5qfjvHq/dzsd/t1/MtfsO+m9/MxF0A61D5jJn6GBiHstCBxHyHCx0ADHPQ9AbiXkugiYVQZOKoElF0KQiaFIRNKkImlQETSqCJhVBk4qgSUXQpCJoUhE0qQiaVARNKoImFUGTiqBJRdCkImhSETSpCJpUBE0qgiYVQZOKoElF0KQiaFIRNKkImlQETSrTfyVFzTdS3Rs/m/csNKncDNp34TGLkhYPHrbI4vH5yZGDXARNKkVBO0czWmmDh2Xx8g/799awIwepFAft2MEoNe39Dtqxg706bbfqyGGl6a22OWdoUvkj6JJjh5Wml5LW/m521UKLmtbWNvYuaE8O2YtzrZ5daEcPRlpz1Hiz6UmhqIm2tamLQZcePURNlNKWrrV5daFFTS8RMS9L4OvQomatyHZuBl3zqoeoqVXTTEmLD58+fP4Vfceld879atVT8ZGjNlBrzSUtx7F4oddeTO0FkVePdqqDXpb16yvs+9Szl1VBL8v2I4W4cxvVx+qglyX2nCzwfZulhU1Bv/EEkAgRoxbyixXrylZRDYUs9ClrTY3oMQz/CJa1plSLVsIX+pS15pyWo9c06FPivm+9Hrm7BX1K3PdhxPFzSNB/E3gOMzx/+g+aVGgk8pNqOgAAAABJRU5ErkJggg==";

export default function handler(req, res) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "hannutv.vercel.app";
  const proto = req.headers["x-forwarded-proto"] || "https";
  const customUrl = String(req.query.url || "");
  const appUrl = /^https?:\/\//i.test(customUrl) ? customUrl : `${proto}://${host}/`;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>FullScreen</key><true/>
      <key>Icon</key><data>${ICON_B64}</data>
      <key>IgnoreManifestScope</key><false/>
      <key>IsRemovable</key><true/>
      <key>Label</key><string>HANNUTV</string>
      <key>PayloadDescription</key><string>Adds HANNUTV full-screen app icon directly to your iPhone Home Screen</string>
      <key>PayloadDisplayName</key><string>HANNUTV</string>
      <key>PayloadIdentifier</key><string>com.hannutv.ios.webclip</string>
      <key>PayloadType</key><string>com.apple.webClip.managed</string>
      <key>PayloadUUID</key><string>7A3F2B10-914D-4F2C-B8A1-202612140001</string>
      <key>PayloadVersion</key><integer>1</integer>
      <key>Precomposed</key><true/>
      <key>URL</key><string>${appUrl}</string>
    </dict>
  </array>
  <key>PayloadDescription</key><string>Official HANNUTV Full-Screen App for iPhone &amp; iPad</string>
  <key>PayloadDisplayName</key><string>HANNUTV App</string>
  <key>PayloadIdentifier</key><string>com.hannutv.ios.profile</string>
  <key>PayloadOrganization</key><string>HANNUTV</string>
  <key>PayloadRemovalDisallowed</key><false/>
  <key>PayloadType</key><string>Configuration</string>
  <key>PayloadUUID</key><string>7A3F2B10-914D-4F2C-B8A1-202612140002</string>
  <key>PayloadVersion</key><integer>1</integer>
</dict>
</plist>`;

  res.setHeader("Content-Type", "application/x-apple-aspen-config; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="HANNUTV-iOS.mobileconfig"');
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).send(xml);
}
