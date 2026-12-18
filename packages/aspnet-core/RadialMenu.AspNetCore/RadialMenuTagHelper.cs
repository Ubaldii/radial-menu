using System.Text;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Html;
using Microsoft.AspNetCore.Mvc.TagHelpers;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.AspNetCore.Razor.TagHelpers;

namespace RadialMenu.AspNetCore;

/// <summary>
/// Renders a radial menu on the server. Every slice is a real link, so the menu
/// navigates even before <c>radial-menu.js</c> loads; the script adds opening,
/// tooltips and keyboard support.
/// </summary>
/// <example>
/// <code>
/// &lt;radial-menu variant="Liquid" fab-label="HOME"&gt;
///     &lt;radial-menu-section id="home" label="Home" icon="home" asp-controller="Home" asp-action="Index" /&gt;
///     &lt;radial-menu-section id="help" label="Help" icon="help" href="/help" /&gt;
///     ...
/// &lt;/radial-menu&gt;
/// </code>
/// </example>
[HtmlTargetElement("radial-menu")]
[RestrictChildren("radial-menu-section")]
public sealed class RadialMenuTagHelper : TagHelper
{
    internal static readonly object ContextKey = new();

    private readonly HtmlEncoder _encoder;

    public RadialMenuTagHelper(HtmlEncoder encoder) => _encoder = encoder;

    /// <summary>Sections built in code, as an alternative to child <c>&lt;radial-menu-section&gt;</c> tags.</summary>
    public IEnumerable<RadialMenuSection>? Sections { get; set; }

    /// <summary>Section lit while the wheel is closed. Default: the section whose controller matches the request, else the first.</summary>
    public string? ActiveId { get; set; }

    /// <summary>Text in the centre button. Default: "MENU".</summary>
    public string FabLabel { get; set; } = "MENU";

    public RadialMenuVariant Variant { get; set; } = RadialMenuVariant.Glass;

    public RadialMenuPosition Position { get; set; } = RadialMenuPosition.Fixed;

    /// <summary>Main colour of the slices: any CSS colour (HEX, RGBA, …). Default: the variant's.</summary>
    public string? SliceColor { get; set; }

    /// <summary>Slice colour under the mouse or keyboard focus. Default: the variant's.</summary>
    public string? HoverColor { get; set; }

    /// <summary>Colour of the centre button. Default: the variant's.</summary>
    public string? FabColor { get; set; }

    /// <summary>HTML id of the root element. Default: generated.</summary>
    public string? Id { get; set; }

    [ViewContext]
    [HtmlAttributeNotBound]
    public ViewContext ViewContext { get; set; } = default!;

    public override async Task ProcessAsync(TagHelperContext context, TagHelperOutput output)
    {
        var children = new List<RadialMenuSection>();
        context.Items[ContextKey] = children;
        await output.GetChildContentAsync();

        var sections = (Sections ?? Enumerable.Empty<RadialMenuSection>()).Concat(children).ToList();
        var geo = new RadialMenuGeometry(sections.Count);
        var id = Id ?? "rm-" + context.UniqueId.Replace("-", "")[..12];
        var activeIdx = FindActive(sections);

        output.TagName = "div";
        output.TagMode = TagMode.StartTagAndEndTag;
        output.Attributes.SetAttribute("id", id);
        output.Attributes.SetAttribute("data-radial-menu", "");
        output.AddClass("rm-root", _encoder);
        output.AddClass("rm-" + Variant.ToString().ToLowerInvariant(), _encoder);
        if (Position == RadialMenuPosition.Static) output.AddClass("rm-static", _encoder);
        var colors = ColorStyle();
        if (colors.Length > 0)
        {
            var existing = output.Attributes.TryGetAttribute("style", out var attr) ? attr.Value?.ToString() + ";" : "";
            output.Attributes.SetAttribute("style", existing + colors);
        }
        output.Content.SetHtmlContent(Render(id, sections, geo, activeIdx));
    }

    // Only characters that can appear in a CSS colour, so a value can't add other declarations.
    private static readonly System.Text.RegularExpressions.Regex SafeColor =
        new(@"^[#a-zA-Z0-9(),.%\s/+-]+$", System.Text.RegularExpressions.RegexOptions.Compiled);

    private string ColorStyle()
    {
        var sb = new StringBuilder();
        void Add(string prop, string? value)
        {
            if (string.IsNullOrWhiteSpace(value)) return;
            if (!SafeColor.IsMatch(value))
                throw new ArgumentException($"\"{value}\" is not a valid CSS colour.", prop);
            sb.Append(prop).Append(':').Append(value.Trim()).Append(';');
        }
        Add("--rm-color-slice", SliceColor);
        Add("--rm-color-hover", HoverColor);
        Add("--rm-color-fab", FabColor);
        return sb.ToString();
    }

    private int FindActive(List<RadialMenuSection> sections)
    {
        if (!string.IsNullOrEmpty(ActiveId))
        {
            var byId = sections.FindIndex(s => s.Id == ActiveId);
            if (byId >= 0) return byId;
        }
        var controller = ViewContext?.RouteData.Values["controller"]?.ToString();
        if (controller != null)
        {
            var byController = sections.FindIndex(s =>
                string.Equals(s.Controller, controller, StringComparison.OrdinalIgnoreCase));
            if (byController >= 0) return byController;
        }
        return 0;
    }

    private IHtmlContent Render(string id, List<RadialMenuSection> sections, RadialMenuGeometry geo, int activeIdx)
    {
        string E(string? s) => _encoder.Encode(s ?? "");
        var N = RadialMenuGeometry.N;
        var sb = new StringBuilder();

        sb.Append("<div class=\"rm-wheel\"><div class=\"rm-frost\" aria-hidden=\"true\"></div>");
        sb.Append($"<svg id=\"{id}-menu\" viewBox=\"0 0 360 360\" role=\"menu\" aria-hidden=\"true\">");
        sb.Append("<defs>");
        sb.Append($"<linearGradient id=\"{id}-edge\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">")
          .Append("<stop offset=\"0%\" style=\"stop-color:var(--rm-edge-1)\"/><stop offset=\"100%\" style=\"stop-color:var(--rm-edge-2)\"/></linearGradient>");
        sb.Append($"<linearGradient id=\"{id}-rim\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">")
          .Append("<stop offset=\"0%\" style=\"stop-color:var(--rm-rim-1)\"/><stop offset=\"50%\" style=\"stop-color:var(--rm-rim-2)\"/><stop offset=\"100%\" style=\"stop-color:var(--rm-rim-3)\"/></linearGradient>");
        sb.Append($"<linearGradient id=\"{id}-active\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">")
          .Append("<stop offset=\"0%\" style=\"stop-color:var(--rm-active-1)\"/><stop offset=\"100%\" style=\"stop-color:var(--rm-active-2)\"/></linearGradient>");
        sb.Append("</defs>");
        sb.Append($"<circle class=\"rm-ring\" cx=\"180\" cy=\"180\" r=\"{N(RadialMenuGeometry.ROuter + 6)}\" stroke=\"url(#{id}-rim)\"></circle>");

        sb.Append($"<g class=\"rm-slices\" style=\"--rm-edge:url(#{id}-edge);--rm-active-fill:url(#{id}-active)\">");
        for (var i = 0; i < sections.Count; i++)
        {
            var s = sections[i];
            var active = i == activeIdx;
            var (cx, cy) = geo.Center(i);
            sb.Append($"<a class=\"rm-slice-link\" href=\"{E(s.Url ?? "#")}\" role=\"menuitem\" tabindex=\"-1\" aria-label=\"{E(s.Label)}\" data-rm-idx=\"{i}\" data-rm-id=\"{E(s.Id)}\"")
              .Append($" data-rm-center=\"{N(cx)},{N(cy)}\" data-rm-arc=\"{geo.Arc(i)}\"")
              .Append(active ? " aria-current=\"page\">" : ">")
              .Append($"<path class=\"rm-slice{(active ? " is-active" : "")}\" style=\"--rm-i:{i}\" d=\"{geo.Slice(i)}\"></path></a>");
        }
        sb.Append("</g>");
        sb.Append($"<path class=\"rm-arc\" d=\"{geo.Arc(activeIdx)}\"></path>");

        sb.Append("<g class=\"rm-icons\" aria-hidden=\"true\">");
        for (var i = 0; i < sections.Count; i++)
        {
            if (string.IsNullOrEmpty(sections[i].Icon)) continue;
            var (x, y) = geo.Center(i);
            sb.Append($"<g class=\"rm-icon{(i == activeIdx ? " is-active" : "")}\" data-rm-icon=\"{i}\" transform=\"translate({N(x - 12)} {N(y - 12)})\">")
              .Append("<g class=\"rm-icon-inner\" fill=\"none\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\">")
              .Append(RadialMenuIcons.Resolve(sections[i].Icon!)) // trusted: built-in or developer-supplied markup
              .Append("</g></g>");
        }
        sb.Append("</g></svg></div>");

        sb.Append($"<button class=\"rm-fab\" type=\"button\" aria-haspopup=\"menu\" aria-expanded=\"false\" aria-controls=\"{id}-menu\">")
          .Append($"<span class=\"rm-fab-label\">{E(FabLabel)}</span></button>");
        sb.Append("<div class=\"rm-tooltip\" role=\"presentation\"></div>");

        return new HtmlString(sb.ToString());
    }
}
