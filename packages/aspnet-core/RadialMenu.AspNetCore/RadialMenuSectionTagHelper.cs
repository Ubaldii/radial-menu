using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.Routing;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.AspNetCore.Razor.TagHelpers;

namespace RadialMenu.AspNetCore;

/// <summary>
/// One slice inside <c>&lt;radial-menu&gt;</c>. The link comes from <c>href</c>, or is
/// generated from <c>asp-controller</c> / <c>asp-action</c> / <c>asp-area</c> / <c>asp-page</c>.
/// </summary>
[HtmlTargetElement("radial-menu-section", ParentTag = "radial-menu", TagStructure = TagStructure.WithoutEndTag)]
public sealed class RadialMenuSectionTagHelper : TagHelper
{
    private readonly IUrlHelperFactory _urlHelperFactory;

    public RadialMenuSectionTagHelper(IUrlHelperFactory urlHelperFactory) => _urlHelperFactory = urlHelperFactory;

    public string Id { get; set; } = "";
    public string Label { get; set; } = "";
    /// <summary>Built-in icon name or raw SVG markup (24×24).</summary>
    public string? Icon { get; set; }
    public string? Href { get; set; }

    [HtmlAttributeName("asp-controller")] public string? Controller { get; set; }
    [HtmlAttributeName("asp-action")] public string? Action { get; set; }
    [HtmlAttributeName("asp-area")] public string? Area { get; set; }
    [HtmlAttributeName("asp-page")] public string? Page { get; set; }

    [ViewContext]
    [HtmlAttributeNotBound]
    public ViewContext ViewContext { get; set; } = default!;

    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        output.SuppressOutput();
        if (!context.Items.TryGetValue(RadialMenuTagHelper.ContextKey, out var list) ||
            list is not List<RadialMenuSection> sections)
            return;

        sections.Add(new RadialMenuSection
        {
            Id = Id,
            Label = Label,
            Icon = Icon,
            Url = Href ?? BuildUrl(),
            Controller = Controller,
        });
    }

    private string? BuildUrl()
    {
        if (Controller is null && Action is null && Page is null) return null;
        var url = _urlHelperFactory.GetUrlHelper(ViewContext);
        var values = Area is null ? null : new { area = Area };
        return Page is not null
            ? url.Page(Page, values)
            : url.Action(Action ?? "Index", Controller, values);
    }
}
