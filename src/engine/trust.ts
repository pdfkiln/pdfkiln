// The native --trust: sites the user names, which --header and --cookie go
// to besides the input's own host, and which pages may reach on a private
// address, at their own port only (an origin: another port of the same host
// stays refused). A page read from a file has no host: these sites are the
// only ones that get them. Certificates are checked as for any site.

// A host as the URL parser writes it, lowercase, an IPv6 address without
// its brackets: the relay sees it so on a CONNECT.
const bare = (host: string) => host.toLowerCase().replace(/^\[|\]$/g, '');

export class Trust {
  private readonly hosts = new Set<string>();
  private readonly origins = new Set<string>();

  // The sites of --trust, or the value that is not an http or https
  // address with a host.
  static from(values: string[]): Trust | { bad: string } {
    const t = new Trust();
    for (const value of values) {
      const u = URL.parse(value);
      if (!u || !/^https?:$/.test(u.protocol) || !u.hostname) return { bad: value };
      const host = bare(u.hostname);
      t.hosts.add(host);
      t.origins.add(`${host}:${Number(u.port) || (u.protocol === 'https:' ? 443 : 80)}`);
    }
    return t;
  }

  get size(): number {
    return this.hosts.size;
  }

  // Whether --header and --cookie go with a request to this URL.
  hasHost(url: string): boolean {
    const u = URL.parse(url);
    return Boolean(u && /^https?:$/.test(u.protocol) && this.hosts.has(bare(u.hostname)));
  }

  // Whether this host may be reached on this port, even at a private
  // address.
  allows(host: string, port: number): boolean {
    return this.origins.has(`${bare(host)}:${port}`);
  }
}
