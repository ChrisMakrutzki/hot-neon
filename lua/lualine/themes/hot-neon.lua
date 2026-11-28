-- Statusline for colors/hot-neon.lua; lualine's "auto" theme loads it by the colorscheme's name.
-- Generated from palette/hot-neon.json by build.mjs.
local bg, bar, mid, dim = "#000000", "#0a090b", "#100f12", "#aca6b0"

local function mode(color)
  return {
    a = { fg = bg, bg = color, gui = "bold" },
    b = { fg = color, bg = mid },
    c = { fg = dim, bg = bar },
  }
end

return {
  normal = mode("#6f9bff"),
  insert = mode("#4dff88"),
  visual = mode("#ff5fd2"),
  replace = mode("#ff4d6d"),
  command = mode("#ffc93d"),
  terminal = mode("#3fd2ff"),
  inactive = {
    a = { fg = dim, bg = bar },
    b = { fg = dim, bg = bar },
    c = { fg = "#68626c", bg = bar },
  },
}
