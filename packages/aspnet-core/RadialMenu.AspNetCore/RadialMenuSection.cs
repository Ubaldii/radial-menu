namespace RadialMenu.AspNetCore;

/// <summary>One slice of the wheel.</summary>
public sealed class RadialMenuSection
{
    public RadialMenuSection() { }

    public RadialMenuSection(string id, string label, string? url = null, string? icon = null)
    {
        Id = id;
        Label = label;
        Url = url;
        Icon = icon;
    }

    /// <summary>Unique id, used by <c>active-id</c>.</summary>
    public string Id { get; set; } = "";

    /// <summary>Text for the tooltip and the screen-reader label.</summary>
    public string Label { get; set; } = "";

    /// <summary>Link target of the slice.</summary>
    public string? Url { get; set; }

    /// <summary>
    /// A built-in icon name (see <see cref="RadialMenuIcons"/>) or raw SVG markup for a 24×24 viewBox.
    /// Raw markup is written as is, so never pass user input here.
    /// </summary>
    public string? Icon { get; set; }

    /// <summary>
    /// Controller this slice belongs to. When <c>active-id</c> is not set, the slice whose
    /// controller matches the current request is lit.
    /// </summary>
    public string? Controller { get; set; }
}
