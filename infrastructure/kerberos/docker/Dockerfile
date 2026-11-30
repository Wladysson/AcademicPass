FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    krb5-kdc \
    krb5-admin-server \
    krb5-user \
    && rm -rf /var/lib/apt/lists/*

COPY config/krb5.conf /etc/krb5.conf
COPY config/kdc.conf /etc/krb5kdc/kdc.conf
COPY config/kadm5.acl /etc/krb5kdc/kadm5.acl
COPY scripts/ /usr/local/bin/academicpass/

RUN chmod +x /usr/local/bin/academicpass/*.sh \
    && mkdir -p /var/lib/krb5kdc /etc/security/keytabs

EXPOSE 88/udp 88/tcp 464/udp 464/tcp 749/tcp

CMD ["sh", "-c", "krb5kdc -n & exec kadmind -nofork"]
