use std::rc::Rc;

use gpui::{App, ClickEvent, InteractiveElement, IntoElement, ParentElement, RenderOnce, SharedString, StatefulInteractiveElement, Styled, Window, div, prelude::FluentBuilder};
use gpui_component::{ActiveTheme, StyledExt, v_flex};

fn pk_sidebar_text() -> gpui::Hsla {
    gpui::hsla(36.0 / 360.0, 0.16, 0.84, 1.0)
}

fn pk_sidebar_muted() -> gpui::Hsla {
    gpui::hsla(36.0 / 360.0, 0.14, 0.72, 0.68)
}

fn pk_sidebar_hover() -> gpui::Hsla {
    gpui::hsla(18.0 / 360.0, 0.45, 0.24, 0.72)
}

fn pk_sidebar_active() -> gpui::Hsla {
    gpui::hsla(16.0 / 360.0, 0.62, 0.48, 0.92)
}

#[derive(IntoElement)]
pub struct MenuGroup {
    title: SharedString,
    children: Vec<MenuGroupItem>,
}

impl MenuGroup {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self {
            title: title.into(),
            children: Vec::new(),
        }
    }

    pub fn child(mut self, child: MenuGroupItem) -> Self {
        self.children.push(child);
        self
    }
}

impl RenderOnce for MenuGroup {
    fn render(self, _window: &mut gpui::Window, cx: &mut gpui::App) -> impl gpui::IntoElement {
        let title = div()
            .px_3()
            .pt_3()
            .pb_1()
            .text_xs()
            .font_semibold()
            .text_color(pk_sidebar_muted())
            .child(self.title);

        v_flex()
            .gap_1()
            .child(title)
            .child(
                v_flex()
                    .gap_1()
                    .p_1()
                    .rounded(cx.theme().radius_lg)
                    .bg(gpui::hsla(220.0 / 360.0, 0.18, 0.12, 0.55))
                    .border_1()
                    .border_color(gpui::hsla(36.0 / 360.0, 0.18, 0.82, 0.08))
                    .children(self.children),
            )
    }
}

#[derive(IntoElement)]
pub struct MenuGroupItem {
    title: SharedString,
    active: bool,
    on_click: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl MenuGroupItem {
    pub fn new(title: impl Into<SharedString>) -> Self {
        Self {
            title: title.into(),
            active: false,
            on_click: None,
        }
    }

    pub fn active(mut self, active: bool) -> Self {
        self.active = active;
        self
    }

    pub fn on_click(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for MenuGroupItem {
    fn render(self, _window: &mut gpui::Window, cx: &mut gpui::App) -> impl IntoElement {
        let mut item = div()
            .id(self.title.clone())
            .px_3()
            .py_2()
            .text_sm()
            .font_medium()
            .text_color(pk_sidebar_text())
            .child(self.title)
            .rounded(cx.theme().radius)
            .when_some(self.on_click, |this, on_click| {
                this.on_click(move |event, window, cx| {
                    (on_click)(event, window, cx);
                })
            });

        if self.active {
            item = item.font_medium()
                .bg(pk_sidebar_active())
                .border_1()
                .border_color(gpui::hsla(34.0 / 360.0, 0.3, 0.82, 0.2))
                .text_color(gpui::white());
        } else {
            item = item.hover(|this| {
                this.bg(pk_sidebar_hover())
                    .text_color(gpui::white())
            })
        }

        item
    }
}
