#!/bin/zsh
# Builds the Hot Neon Islands plugin jar next to this script, and updatePlugins.xml, a local plugin repository that points at it.
# One-time setup: Settings → Plugins → ⚙ → Manage Plugin Repositories → add the file:// URL this prints, then install or update the plugin from there.
# After that, bump "version" in package.json, run `node build.mjs`, then this, and IntelliJ offers the new jar as a plugin update.
# Needs zsh and zip (both ship with macOS).
set -euo pipefail
dir=${0:A:h}
cd "$dir"
xml() { sed -n "s:.*<$1[^>]*>\(.*\)</$1>.*:\1:p" META-INF/plugin.xml | head -1; }
id=$(xml id)
name=$(xml name)
version=$(xml version)
since=$(sed -n 's:.*<idea-version since-build="\([^"]*\)".*:\1:p' META-INF/plugin.xml)
jar="hot-neon-islands-${version}.jar"
rm -f -- *.jar(N)
zip -qrX "$jar" META-INF themes
cat > updatePlugins.xml <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<plugins>
  <plugin id="${id}" url="file://${dir}/${jar}" version="${version}">
    <idea-version since-build="${since}"/>
    <name>${name}</name>
  </plugin>
</plugins>
EOF
echo "jar:        ${dir}/${jar}"
echo "repository: file://${dir}/updatePlugins.xml"
