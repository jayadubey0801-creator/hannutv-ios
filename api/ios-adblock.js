export const config = {
  runtime: "edge",
};

export default function handler(req) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>DNSSettings</key>
      <dict>
        <key>DNSProtocol</key>
        <string>HTTPS</string>
        <key>ServerAddresses</key>
        <array>
          <string>94.140.14.14</string>
          <string>94.140.15.15</string>
          <string>2a10:50c0::ad1:ff</string>
          <string>2a10:50c0::ad2:ff</string>
        </array>
        <key>ServerURL</key>
        <string>https://dns.adguard-dns.com/dns-query</string>
      </dict>
      <key>OnDemandRules</key>
      <array>
        <dict>
          <key>Action</key>
          <string>Connect</string>
        </dict>
      </array>
      <key>PayloadDescription</key>
      <string>Brave-Style Network Ad &amp; Popup Blocker for HANNUTV (Blocks third-party video server popups on iOS without breaking playback)</string>
      <key>PayloadDisplayName</key>
      <string>HANNUTV AdShield DNS</string>
      <key>PayloadIdentifier</key>
      <string>com.hannutv.adshield.dns</string>
      <key>PayloadType</key>
      <string>com.apple.dnsSettings.managed</string>
      <key>PayloadUUID</key>
      <string>9B4E1C20-5A18-4D7E-8C22-202612150001</string>
      <key>PayloadVersion</key>
      <integer>1</integer>
    </dict>
  </array>
  <key>PayloadDescription</key>
  <string>Installs Encrypted Ad-Blocking DNS on iPhone/iPad to stop third-party streaming popups across all 16 HANNUTV servers while keeping HANNUTV fast &amp; working.</string>
  <key>PayloadDisplayName</key>
  <string>HANNUTV Brave-DNS AdShield</string>
  <key>PayloadIdentifier</key>
  <string>com.hannutv.adshield.profile</string>
  <key>PayloadOrganization</key>
  <string>HANNUTV</string>
  <key>PayloadRemovalDisallowed</key>
  <false/>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadUUID</key>
  <string>9B4E1C20-5A18-4D7E-8C22-202612150002</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
</dict>
</plist>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/x-apple-aspen-config; charset=utf-8",
      "Content-Disposition": 'attachment; filename="HANNUTV-Brave-AdShield.mobileconfig"',
      "Cache-Control": "no-store"
    }
  });
}
