-- Statusline for colors/{{meta.slug}}.lua; lualine's "auto" theme loads it by the colorscheme's name.
-- Generated from palette/{{meta.slug}}.json by build.mjs.
local bg, bar, mid, dim = "{{base.bg}}", "{{base.sidebar}}", "{{base.float}}", "{{base.muted}}"

local function mode(color)
  return {
    a = { fg = bg, bg = color, gui = "bold" },
    b = { fg = color, bg = mid },
    c = { fg = dim, bg = bar },
  }
end

return {
  normal = mode("{{syntax.type}}"),
  insert = mode("{{accent.green}}"),
  visual = mode("{{accent.magenta}}"),
  replace = mode("{{accent.red}}"),
  command = mode("{{accent.yellow}}"),
  terminal = mode("{{accent.cyan}}"),
  inactive = {
    a = { fg = dim, bg = bar },
    b = { fg = dim, bg = bar },
    c = { fg = "{{base.subtle}}", bg = bar },
  },
}
