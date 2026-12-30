export function Header() {
  return (
    <header>
      <div className="overline">
        <svg
          width="29"
          height="26"
          viewBox="0 0 29 26"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M2 5h9l3 3h13v16H2zM6 5V1h18v7M7 14h15M7 18h9" />
        </svg>
        Corporate identifiers &nbsp; / &nbsp; India
      </div>
      <h1>
        CIN <i>&amp;</i> LLPIN checker
      </h1>
      <p>
        Check the format of Indian company and LLP numbers. This tool cannot confirm
        registration.
      </p>
    </header>
  );
}
