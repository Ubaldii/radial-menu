namespace RadialMenu.AspNetCore;

/// <summary>The three ready-made looks.</summary>
public enum RadialMenuVariant
{
    /// <summary>Dark translucent slices with a gold accent.</summary>
    Glass,
    /// <summary>Gaming HUD in neon teal.</summary>
    Neon,
    /// <summary>Frosted glass that blurs whatever is behind it.</summary>
    Liquid,
}

/// <summary>Where the menu sits on the page.</summary>
public enum RadialMenuPosition
{
    /// <summary>Fixed at the bottom centre of the viewport.</summary>
    Fixed,
    /// <summary>In the normal page flow.</summary>
    Static,
}
