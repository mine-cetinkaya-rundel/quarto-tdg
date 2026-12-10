--- trim-fence-blank-lines.lua
--- Removes blank lines just before a closing fence inside a code block.
---
--- The examples that show a code cell's source, such as
---
---   ````{.markdown filename="report.qmd"}
---   ```{{r}}
---   {{< include _examples/r/_code-snippets/mean-mass.R >}}
---   ```
---   ````
---
--- get a blank line before the closing ``` because the include shortcode
--- always adds a line break after the included text, whether or not the
--- file ends with a newline.
---
--- Only closing fences are affected. A bare ``` line can also open a code
--- block, and markdown needs the blank line before that, so the filter keeps
--- track of which fences are open.

local function trim(text)
  local lines = {}
  for line in (text .. "\n"):gmatch("(.-)\n") do
    lines[#lines + 1] = line
  end

  local out = {}
  local open = {} -- lengths of the open fences, innermost last
  for _, line in ipairs(lines) do
    local ticks, info = line:match("^%s*(```+)%s*(.-)%s*$")
    if ticks then
      local innermost = open[#open]
      if info == "" and innermost and #ticks >= innermost then
        -- Closing fence: drop the blank lines before it.
        while #out > 0 and out[#out]:match("^%s*$") do
          table.remove(out)
        end
        table.remove(open)
      else
        open[#open + 1] = #ticks
      end
    end
    out[#out + 1] = line
  end
  return table.concat(out, "\n")
end

function CodeBlock(el)
  local text = trim(el.text)
  if text ~= el.text then
    el.text = text
    return el
  end
end
