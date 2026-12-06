-- Statusline for colors/hot-neon-light.lua; lualine's "auto" theme loads it by the colorscheme's name.
-- Generated from palette/hot-neon-light.json by build.mjs.
local bg, bar, mid, dim = "#f7f7f9", "#efeff2", "#ffffff", "#4b4c53"

local function mode(color)
  return {
    a = { fg = bg, bg = color, gui = "bold" },
    b = { fg = color, bg = mid },
    c = { fg = dim, bg = bar },
  }
end

return {
  normal = mode("#154adc"),
  insert = mode("#057c38"),
  visual = mode("#c31c9c"),
  replace = mode("#d2164a"),
  command = mode("#876606"),
  terminal = mode("#027592"),
  inactive = {
    a = { fg = dim, bg = bar },
    b = { fg = dim, bg = bar },
    c = { fg = "#9c9da5", bg = bar },
  },
}
