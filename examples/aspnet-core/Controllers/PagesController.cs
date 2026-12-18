using Microsoft.AspNetCore.Mvc;

namespace RadialMenuExample.Controllers;

// One controller per menu section: the menu lights the slice whose
// asp-controller matches the current request.
public class HomeController : Controller { public IActionResult Index() => View("Page", "Home"); }
public class CatalogController : Controller { public IActionResult Index() => View("Page", "Catalog"); }
public class GalleryController : Controller { public IActionResult Index() => View("Page", "Gallery"); }
public class ProfileController : Controller { public IActionResult Index() => View("Page", "Profile"); }
public class SettingsController : Controller { public IActionResult Index() => View("Page", "Settings"); }
public class HelpController : Controller { public IActionResult Index() => View("Page", "Help"); }
