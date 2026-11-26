import React, { useRef, useState } from "react";
import { f7, Link, Popover } from "framework7-react";
import { translate } from "../../../i18n";
import { bookClass } from "../../ScheduleClass/bookClass";

export default function ServiceBookingButton({
  service,
  user,
  router,
  className,
  style,
  children,
}) {
  const trigger = useRef(null);
  const label = useRef(null);
  const popover = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const admin = window.GlobalConfig?.Admin;
  const classBooking = Boolean(admin?.lop_hoc_pt);
  const classOnly = classBooking && Boolean(admin?.lop_hoc_pt_only);
  const serviceHref = user
    ? `/schedule/?SelectedTitle=${encodeURIComponent(service.Title)}&SelectedId=${service.ID}`
    : "/login/";
  const triggerProps = {
    className: `service-booking-button ${className}`,
    style,
  };

  if (!classBooking || (classOnly && !user)) {
    return (
      <Link href={serviceHref} {...triggerProps}>
        {children}
      </Link>
    );
  }

  if (classOnly) {
    return (
      <button type="button" {...triggerProps} onClick={() => bookClass(router)}>
        {children}
      </button>
    );
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        {...triggerProps}
        aria-expanded={expanded}
        onClick={() => {
          const anchor = trigger.current.classList.contains("btn-submit-order")
            ? label.current
            : trigger.current;
          f7.popover.open(popover.current.refs.el, anchor, false);
        }}
      >
        <span ref={label} className="service-booking-label">{children}</span>
      </button>
      <Popover
        ref={popover}
        className="service-booking-popover"
        closeOnEscape
        onPopoverOpened={(instance) => {
          const close = () => instance.close(false);
          router.on("pageBeforeOut", close);
          instance.once("popoverClose popoverBeforeDestroy", () => {
            router.off("pageBeforeOut", close);
          });
          setExpanded(true);
          instance.el.querySelector("a").focus();
        }}
        onPopoverClose={({ el }) => {
          setExpanded(false);
          if (el.contains(document.activeElement)) trigger.current?.focus();
        }}
      >
        <Link noLinkClass popoverClose href={serviceHref}>
          {translate("Đặt lịch dịch vụ")}
        </Link>
        {user ? (
          <button
            type="button"
            onClick={() => {
              popover.current.close(false);
              bookClass(router);
            }}
          >
            {translate("Đặt lịch theo lớp")}
          </button>
        ) : (
          <Link noLinkClass popoverClose href="/login/">
            {translate("Đặt lịch theo lớp")}
          </Link>
        )}
      </Popover>
    </>
  );
}
