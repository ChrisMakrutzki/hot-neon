-- Statusline for colors/hot-neon-paper.lua; lualine's "auto" theme loads it by the colorscheme's name.
-- Generated from palette/hot-neon-paper.json by build.mjs.
local bg, bar, mid, dim = "#d6d6d6", "#cfcfcf", "#dedede", "#4a4a4a"

local function mode(color)
  return {
    a = { fg = bg, bg = color, gui = "bold" },
    b = { fg = color, bg = mid },
    c = { fg = dim, bg = bar },
  }
end

return {
  normal = mode("#1e4ccf"),
  insert = mode("#066733"),
  visual = mode("#9c2284"),
  replace = mode("#ab1a40"),
  command = mode("#7b5100"),
  terminal = mode("#06617b"),
  inactive = {
    a = { fg = dim, bg = bar },
    b = { fg = dim, bg = bar },
    c = { fg = "#8a8a8a", bg = bar },
  },
}
